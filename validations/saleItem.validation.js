const { getAllSubCategories } = require("../util/enums");

const Joi = require("joi").extend(require("@joi/date"));
const { s3ImageFileCheck } = require("./custom.validation");

const createSaleItem = {
  body: Joi.object().keys({
    liveBreakId: Joi.string().required(),
    itemCategory: Joi.string()
      .required()
      .valid(...getAllSubCategories()),
    teamId: Joi.string().allow(""),
    divisionId: Joi.string().allow(""),
    itemName: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().min(1).required(),
    quantity: Joi.number().integer().required(),
    image: Joi.string().custom(s3ImageFileCheck).allow(""),
  }),
};

const updateSaleItem = {
  params: Joi.object().keys({
    saleItemId: Joi.string().required(),
  }),
  body: Joi.object().keys({
    itemCategory: Joi.string()
      .required()
      .valid(...getAllSubCategories()),
    teamId: Joi.string().allow(""),
    divisionId: Joi.string().allow(""),
    itemName: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().min(1).required(),
    image: Joi.string().custom(s3ImageFileCheck).allow(""),
  }),
};

const deleteSaleItem = {
  params: Joi.object().keys({
    saleItemId: Joi.string().required(),
  }),
};

const getSaleItemById = {
  params: Joi.object().keys({
    saleItemId: Joi.string().required(),
  }),
};

const getSaleItems = {
  query: Joi.object().keys({
    liveBreakId: Joi.string().required(),
    pageSize: Joi.number(),
    pageNumber: Joi.number(),
    showAvailableToBuy: Joi.boolean(),
    sortBy: Joi.string().allow(""),
  }),
};

module.exports = {
  createSaleItem,
  updateSaleItem,
  deleteSaleItem,
  getSaleItems,
  getSaleItemById,
};
