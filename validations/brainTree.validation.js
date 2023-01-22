const Joi = require("joi");
const { mongoObjectId, parseObjectId } = require("./custom.validation");

const addPaymentMethod = {
  body: Joi.object({
    nonce: Joi.string().required(),
  }),
};

const purchaseSaleItem = {
  body: Joi.object({
    saleItemId: Joi.string().required(),
    paymentMethodId: Joi.string().custom(mongoObjectId),
    addressId: Joi.string().custom(mongoObjectId),
  }),
};

const getPaymentMethods = {
  query: Joi.object({
    pageSize: Joi.number().integer().max(40),
    pageNumber: Joi.number().integer(),
    sortBy: Joi.string(),
  }),
};

const buyerPurchasedOrders = {
  query: Joi.object({
    liveBreak: Joi.string().custom(parseObjectId),
    seller: Joi.string().allow("").custom(mongoObjectId),
    pageSize: Joi.number().integer().max(40),
    pageNumber: Joi.number().integer(),
    sortBy: Joi.string(),
  }),
};

const sellerSoldItems = {
  query: Joi.object({
    liveBreak: Joi.string().custom(parseObjectId),
    buyer: Joi.string().allow("").custom(mongoObjectId),
    pageSize: Joi.number().integer().max(40),
    pageNumber: Joi.number().integer(),
    sortBy: Joi.string(),
  }),
};

const getPurchaseOrderDetails = {
  params: Joi.object({
    orderId: Joi.string().custom(mongoObjectId),
  }),
};

const getSoldOrderDetails = {
  params: Joi.object({
    orderId: Joi.string().custom(mongoObjectId),
  }),
};

module.exports = {
  addPaymentMethod,
  purchaseSaleItem,
  getPaymentMethods,
  sellerSoldItems,
  buyerPurchasedOrders,
  getPurchaseOrderDetails,
  getSoldOrderDetails,
};
