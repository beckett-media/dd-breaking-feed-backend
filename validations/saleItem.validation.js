const Joi = require("joi").extend(require("@joi/date"));

const createSaleItem = {
  body: Joi.object().keys({
    liveBreakId: Joi.string().required(),
    itemName: Joi.string().required(),
    price: Joi.number().min(1).required(),
  }),
};

const updateSaleItem = {
  body: Joi.object().keys({
    liveBreakId: Joi.string().required(),
    itemName: Joi.string().required(),
    price: Joi.number().min(1).required(),
  }),
};

const deleteSaleItem = {
  body: Joi.object().keys({
    liveBreakId: Joi.string().required(),
  }),
};

const getSaleItems = {
  body: Joi.object().keys({
    liveBreakId: Joi.string().required(),
    pageSize: Joi.number(),
    pageNumber: Joi.number(),
  }),
};

module.exports = {
  createSaleItem,
  updateSaleItem,
  deleteSaleItem,
  getSaleItems,
};
