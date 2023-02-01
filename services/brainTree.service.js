const braintree = require("braintree");
const httpStatus = require("http-status");
const ApiError = require("../util/ApiError");
const SimpleLogger = require("../config/logger");

const { BrainTreePaymentMethod } = require("../mongoose-models");
const {
  createBrainTreeTransaction,
} = require("./brainTreeTransaction.service");
const { getSaleItem } = require("./saleItem.service");
const addressService = require("./address.service");
const braintreeTransanctionService = require("./brainTreeTransaction.service");
const { isSaleItemSaleable } = require("./helper");
const { throwBrainTreeError } = require("../helpers/brainTree.helper");

const gateway = new braintree.BraintreeGateway({
  environment: braintree.Environment.Sandbox,
  merchantId: process.env.BRAINTREE_MERCHANT_ID,
  publicKey: process.env.BRAINTREE_PUBLIC_KEY,
  privateKey: process.env.BRAINTREE_PRIVATE_KEY,
});

const getClientToken = async () => {
  const response = await gateway.clientToken.generate({});
  return response.clientToken;
};

const addPaymentMethod = async (user, paymentMethodNonce, billingAddress) => {
  if (!user.brainTreeId) {
    const brainTreeId = await createBrainTreeCustomerId(user);
    user.brainTreeId = brainTreeId;
    await user.save();
  }

  const totalPaymentMethod = await countNumberOfPaymentMethods(user.id);

  if (totalPaymentMethod >= 10) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "You can not add more than 10 payment methods"
    );
  }

  let res;
  try {
    res = await gateway.paymentMethod.create({
      customerId: user.brainTreeId,
      paymentMethodNonce,
      billingAddress,
    });
  } catch (error) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Invalid payment method. Please double check your card and billing address info"
    );
  }

  if (!res.success) {
    throwBrainTreeError(res);
  }

  let {
    creditCard: {
      expirationYear,
      expirationMonth,
      cardType,
      last4,
      uniqueNumberIdentifier,
      token,
      imageUrl,
    },
  } = res;

  const paymentMethod = await BrainTreePaymentMethod.create({
    user: user.id,
    cardholderName: res?.creditCard?.cardholderName || "Unknown",
    expirationYear,
    expirationMonth,
    cardType,
    last4,
    uniqueNumberIdentifier,
    token,
    imageUrl,
    default: totalPaymentMethod === 0,
  });
  return {
    id: paymentMethod._id,
    last4,
    cardType,
    imageUrl,
    message: "Payment method added successfully",
  };
};

const findPaymentMethodByIdAndUserId = async (paymentMethodId, userId) => {
  const paymentMethod = await BrainTreePaymentMethod.findOne({
    _id: paymentMethodId,
    user: userId,
  });
  if (!paymentMethod)
    throw new ApiError(httpStatus.NOT_FOUND, "Payment method not found");
  return paymentMethod;
};

const findDefaultPaymentMethod = async (userId) => {
  const method = await BrainTreePaymentMethod.findOne({
    user: userId,
    default: true,
  });
  if (!method) throw new Error("No default payment method found");
  return method;
};

const makePaymentMethodDefault = async (userId, paymentMethodId) => {
  let paymentMethod = await BrainTreePaymentMethod.findOneAndUpdate(
    { _id: paymentMethodId, user: userId },
    {
      $set: {
        default: true,
      },
    },
    { new: true }
  );

  if (!paymentMethod) {
    throw new Error("No payment method found with this ID");
  }

  await BrainTreePaymentMethod.updateMany(
    { user: userId, _id: { $ne: paymentMethodId }, default: true },
    { $set: { default: false } }
  );

  return {
    id: paymentMethod._id,
    last4: paymentMethod.last4,
    cardType: paymentMethod.cardType,
    imageUrl: paymentMethod.imageUrl,
    default: paymentMethod.default,
  };
};

const queryPaymentMethods = async (filter, options) => {
  const results = await BrainTreePaymentMethod.paginate(filter, options);
  return results;
};

const isPaymentMethodExist = async (userId) => {
  const result = await BrainTreePaymentMethod.findOne({
    user: userId,
  })
    .select("_id")
    .lean();
  return result ? true : false;
};

const countNumberOfPaymentMethods = async (userId) => {
  const result = await BrainTreePaymentMethod.countDocuments({
    user: userId,
  });
  return result;
};

const createBrainTreeCustomerId = async (user) => {
  if (user.brainTreeId) return user.brainTreeId;

  const response = await gateway.customer.create({
    email: user.email,
  });

  if (!response.success) {
    //throw error from here
    const deepErrors = response.errors.deepErrors();
    SimpleLogger.error(deepErrors);
    return user;
  }

  return response.customer.id;
};

const purchaseSaleItem = async (user, payload) => {
  const { saleItemId, paymentMethodId, addressId, deviceData } = payload;

  const [saleItem, address, paymentMethod] = await Promise.all([
    getSaleItem(saleItemId, { useMasterKey: true }),
    addressId
      ? addressService.getAddressByIdAndUserId(addressId, user._id)
      : addressService.getDefaultAddress(user._id),
    paymentMethodId
      ? findPaymentMethodByIdAndUserId(paymentMethodId, user._id)
      : findDefaultPaymentMethod(user._id),
  ]);

  if (!isSaleItemSaleable(saleItem)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "SaleItem is not available to sale yet"
    );
  }
  if (saleItem.get("userInfo").id === user._id) {
    throw new ApiError(httpStatus.FORBIDDEN, "You can't buy your own item");
  }

  const amount = saleItem.get("price");
  const response = await gateway.transaction.sale({
    paymentMethodToken: paymentMethod.token,
    amount,
    deviceData,
    options: {
      submitForSettlement: true,
    },
  });

  if (!response.success) throwBrainTreeError(response);

  const transaction = await createBrainTreeTransaction({
    buyer: `${user.id}`,
    seller: saleItem.get("userInfo").id,
    paymentMethod: `${paymentMethod.id}`,
    transactionId: response.transaction.id,
    transactionStatus: response.transaction.status,
    saleItem: saleItemId,
    liveBreak: saleItem.get("liveBreak").id,
    amount,
    address: address._id,
  });

  saleItem.set("sold", true);

  if (
    saleItem.get("liveBreak").get("isBuyIn") &&
    !saleItem.get("liveBreak").get("startTime")
  ) {
    saleItem.set("soldInBuyIn", true);
  }

  await saleItem.save({}, { useMasterKey: true });

  let transactionResp =
    await braintreeTransanctionService.getBuyerTransactionDetails(
      transaction.id,
      user._id
    );

  transactionResp = transactionResp.toJSON();

  delete transactionResp.seller;
  delete transactionResp.liveBreak;

  return transactionResp;
};

module.exports = {
  getClientToken,
  addPaymentMethod,
  queryPaymentMethods,
  purchaseSaleItem,
  findDefaultPaymentMethod,
  createBrainTreeCustomerId,
  isPaymentMethodExist,
  findPaymentMethodByIdAndUserId,
  countNumberOfPaymentMethods,
  makePaymentMethodDefault,
};
