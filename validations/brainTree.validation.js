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
    limit: Joi.number(),
    page: Joi.number(),
  }),
};

const getTransactions = {
  query: Joi.object({
    limit: Joi.number(),
    page: Joi.number(),
  }),
};
module.exports = {
  addPaymentMethod,
  chargeSaleItem,
  getPaymentMethods,
  getTransactions,
};
