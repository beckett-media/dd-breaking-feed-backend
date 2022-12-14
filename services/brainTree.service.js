const Parse = require("parse/node").Parse;
const braintree = require("braintree");
const { throwBrainTreeError } = require("../helpers/brainTree.helper");
const { BrainTreePaymentMethod } = require("../mongoose-models");
const SimpleLogger = require("../config/logger");
const userServices = require("./user.service");
const {
  createBrainTreeTransaction,
} = require("./brainTreeTransaction.service");
const { getLiveBreakById } = require("./liveBreak.service");
const { getSaleItem } = require("./saleItem.service");
const ApiError = require("../util/ApiError");
const httpStatus = require("http-status");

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

const addPaymentMethod = async (authTokens, user, paymentMethodNonce) => {
  if (!user.brainTreeId) {
    user = await createBrainTreeCustomer(authTokens, user);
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

  const existingPaymentMethods = await queryPaymentMethods(
    { user: user.id },
    { limit: 1 }
  );

  await BrainTreePaymentMethod.create({
    user: user.id,
    cardholderName: res?.creditCard?.cardholderName || "Unknown",
    expirationYear,
    expirationMonth,
    cardType,
    last4,
    uniqueNumberIdentifier,
    token,
    default: existingPaymentMethods.totalResults > 0 ? false : true,
  });
  return {};
};

const findPaymentMethodById = async (paymentMethodId) => {
  const paymentMethod = await BrainTreePaymentMethod.findById(paymentMethodId);
  if (!paymentMethod) throw new ApiError("Payment method not found");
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

const createBrainTreeCustomer = async (authtokens, user) => {
  if (user.brainTreeId) return user;

  const response = await gateway.customer.create({
    email: user.email,
  });

  if (!response.success) {
    const deepErrors = response.errors.deepErrors();
    SimpleLogger.error(deepErrors);
    return user;
  }

  const updatedUser = await userServices.updateUser(authtokens, {
    brainTreeId: response?.customer.id,
  });

  return updatedUser;
};

const chargeSaleItem = async (user, payload) => {
  const { liveBreakItemId, liveBreakId, paymentMethodId } = payload;

  await getLiveBreakById(liveBreakId);
  let liveBreakSaleItem = await getSaleItem(liveBreakItemId);
  let liveBreakItemSalePrice = liveBreakSaleItem.get("price");
  let liveBreakItemSaleQuantity = liveBreakSaleItem.get("quantity");

  // race condition to be dealed for multiple users request...
  // to purchase same item with quantity 1
  if (liveBreakSaleItem.get("liveBreak").id !== liveBreakId) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "LiveBreakItem does not belong to the LiveBreak"
    );
  }

  if (liveBreakItemSaleQuantity <= 0) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `${liveBreakSaleItem.get("itemName")} is out of stock`
    );
  }

  let paymentMethod;
  if (paymentMethodId) {
    paymentMethod = await findPaymentMethodById(paymentMethodId);
  } else {
    paymentMethod = await findDefaultPaymentMethod(user);
  }

  const response = await gateway.transaction.sale({
    paymentMethodToken: paymentMethod.token,
    amount: liveBreakItemSalePrice,
  });

  if (!response.success) throwBrainTreeError(response);

  let transactionPayload = {
    user: user.id,
    paymentMethod: paymentMethod.id,
    brainTreeTransactionId: response.transaction.id,
    brainTreeTransactionStatus: response.transaction.status,
    soldItemId: liveBreakItemId,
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
  createBrainTreeCustomer,
};
