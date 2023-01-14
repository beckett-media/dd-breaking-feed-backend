const Joi = require("joi");

const addPaymentMethod = {
  body: Joi.object({
    nonce: Joi.string().required(),
  }),
};

const chargeSaleItem = {
  body: Joi.object({
    liveBreakId: Joi.string().required(),
    liveBreakItemId: Joi.string().required(),
    paymentMethodId: Joi.string(),
  }),
};

const getPaymentMethods = {
  query: Joi.object({
    limit: Joi.number().min(1),
    page: Joi.number().min(1),
  }),
};

const getTransactions = {
  query: Joi.object({
    limit: Joi.number().min(1),
    page: Joi.number().min(1),
  }),
};

const getBuyerOrders = {
  query: Joi.object({
    liveBreakId: Joi.string(),
    saleItemId: Joi.string(),
    transactionId: Joi.string(),
  }),
};

module.exports = {
  addPaymentMethod,
  chargeSaleItem,
  getPaymentMethods,
  getTransactions,
  getBuyerOrders,
};
