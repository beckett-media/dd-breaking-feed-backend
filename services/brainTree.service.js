const braintree = require("braintree");
const { throwBrainTreeError } = require("../helpers/brainTree.helper");
const { BrainTreePaymentMethod } = require("../mongoose-models");
const SimpleLogger = require("../config/logger");
const {
  createBrainTreeTransaction,
} = require("./brainTreeTransaction.service");
const { getLiveBreakById } = require("./liveBreak.service");
const { getSaleItem } = require("./saleItem.service");
const ApiError = require("../util/ApiError");
const httpStatus = require("http-status");
const { isSaleItemSaleable } = require("./helper");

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

const addPaymentMethod = async (user, paymentMethodNonce) => {
  if (!user.brainTreeId) {
    const brainTreeId = await createBrainTreeCustomerId(user);
    user.brainTreeId = brainTreeId;
    await user.save();
  }

  const res = await gateway.paymentMethod.create({
    customerId: user.brainTreeId,
    paymentMethodNonce,
  });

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
    },
  } = res;

  const havePaymentMethod = await isPaymentMethodExist(user.id);

  await BrainTreePaymentMethod.create({
    user: user.id,
    cardholderName: res?.creditCard?.cardholderName || "Unknown",
    expirationYear,
    expirationMonth,
    cardType,
    last4,
    uniqueNumberIdentifier,
    token,
    default: !havePaymentMethod,
  });
  return {
    last4,
    cardType,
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

const findDefaultPaymentMethod = async (user) => {
  const method = await BrainTreePaymentMethod.findOne({
    user: user.id,
    default: true,
  });
  if (!method) throw new Error("Payment Method Not found");
  return method;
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

const chargeSaleItem = async (user, payload) => {
  const { liveBreakItemId, liveBreakId, paymentMethodId } = payload;

  const [liveBreak, liveBreakSaleItem] = await Promise.all([
    getLiveBreakById(liveBreakId),
    getSaleItem(liveBreakItemId),
  ]);

  let liveBreakItemSalePrice = liveBreakSaleItem.get("price");

  // race condition to be dealed for multiple  users request...
  // to purchase same item with quantity 1

  if (!isSaleItemSaleable(liveBreak, liveBreakSaleItem)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "SaleItem is not available to sale yet"
    );
  }

  if (liveBreakSaleItem.get("userInfo").id === user._id) {
    throw new ApiError(httpStatus.FORBIDDEN, "You can't buy your own item");
  }

  let paymentMethod = paymentMethodId
    ? await findPaymentMethodByIdAndUserId(paymentMethodId, user._id)
    : await findDefaultPaymentMethod(user);

  const response = await gateway.transaction.sale({
    paymentMethodToken: paymentMethod.token,
    amount: liveBreakItemSalePrice,
  });

  if (!response.success) throwBrainTreeError(response);

  let transactionPayload = {
    buyer: `${user.id}`,
    seller: liveBreak.get("userId"),
    paymentMethod: `${paymentMethod.id}`,
    brainTreeTransactionId: response.transaction.id,
    brainTreeTransactionStatus: response.transaction.status,
    saleItem: liveBreakItemId,
    liveBreak: liveBreakId,
    amount: liveBreakItemSalePrice,
  };
  await createBrainTreeTransaction(transactionPayload);

  liveBreakSaleItem.set("quantity", liveBreakSaleItem.get("quantity") - 1);
  await liveBreakSaleItem.save();
};

module.exports = {
  getClientToken,
  addPaymentMethod,
  queryPaymentMethods,
  chargeSaleItem,
  findDefaultPaymentMethod,
  createBrainTreeCustomerId,
  isPaymentMethodExist,
  findPaymentMethodByIdAndUserId,
};
