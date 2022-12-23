const { getAllSubCategories } = require("../util/enums");

const Joi = require("joi").extend(require("@joi/date"));

const createSaleItem = {
  body: Joi.object()
    .keys({
      liveBreakId: Joi.string().required(),
      itemType: Joi.string().required(),
      itemCategory: Joi.string()
        .required()
        .valid(...getAllSubCategories()),
      team: Joi.string(),
      division: Joi.string(),
      itemName: Joi.string().required(),
      description: Joi.string().required(),
      price: Joi.number().min(1).required(),
      quantity: Joi.number().min(1).required(),
      image: Joi.string(),
    })
    .or("team", "division")
    .required(),
};

const updateSaleItem = {
  params: Joi.object().keys({
    saleItemId: Joi.string().required(),
  }),
  body: Joi.object().keys({
    itemType: Joi.string().required(),
    itemCategory: Joi.string()
      .required()
      .valid(...getAllSubCategories()),
    team: Joi.string(),
    division: Joi.string(),
    itemName: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().min(1).required(),
    quantity: Joi.number().min(1).required(),
    image: Joi.string(),
  })
  .or("team", "division")
  .required(),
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
  }),
};

module.exports = {
  createSaleItem,
  updateSaleItem,
  deleteSaleItem,
  getSaleItems,
  getSaleItemById,
};
