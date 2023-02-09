const Joi = require("joi");
const { mongoObjectId, parseObjectId } = require("./custom.validation");

const addPaymentMethod = {
  body: Joi.object({
    nonce: Joi.string().required(),
    billingAddress: Joi.object({
      firstName: Joi.string().min(1).max(255),
      lastName: Joi.string().min(1).max(255),
      streetAddress: Joi.string().min(1).max(250),
      extendedAddress: Joi.string().min(1).max(250),
      locality: Joi.string().min(1).max(250),
      region: Joi.string().min(1).max(250),
      postalCode: Joi.string().min(1).max(250),
      countryName: Joi.string().min(1).max(70),
    }),
  }),
};

const purchaseSaleItem = {
  body: Joi.object({
    saleItemId: Joi.string().required(),
    paymentMethodId: Joi.string().custom(mongoObjectId),
    addressId: Joi.string().custom(mongoObjectId),
    deviceData: Joi.string(),
  }),
};

const getPaymentMethods = {
  query: Joi.object({
    pageSize: Joi.number().integer().max(40),
    pageNumber: Joi.number().integer(),
    sortBy: Joi.string(),
    default: Joi.string(),
  }),
};

const makePaymentMethodDefault = {
  params: Joi.object({
    paymentMethodId: Joi.string().allow("").custom(mongoObjectId),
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
  makePaymentMethodDefault
};
