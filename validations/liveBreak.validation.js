const Joi = require("joi").extend(require("@joi/date"));
const {
  BreakTypesEnums,
  LiveBreakCategoriesAndSubCategories,
} = require("../util/enums");
const { parseObjectId, mongoObjectId } = require("./custom.validation");

const liveBreakScheema = {
  scheduledDateTime: Joi.date()
    .format("yyyy-MM-dd'T'HH:mm:ssZ")
    .iso()
    .greater(new Date().setMinutes(new Date().getMinutes() + 5))
    .message("Date and time must be at least 5 minutes in the future.")
    .less(new Date().setDate(new Date().getDate() + 2 * 7))
    .message("Date and time must be within 5 minutes and 2 weeks from now.")
    .required(),
  title: Joi.string().min(7).max(50).required(),
  category: Joi.string()
    .required()
    .valid(...Object.keys(LiveBreakCategoriesAndSubCategories)),
  breakType: Joi.string().valid(...Object.values(BreakTypesEnums)),
  description: Joi.string().required(),
  isBuyIn: Joi.boolean().required(),
};

const createLiveBreak = {
  body: Joi.object(liveBreakScheema).fork(
    [
      "scheduledDateTime",
      "title",
      "category",
      "breakType",
      "description",
      "isBuyIn",
    ],
    (schema) => schema
  ),
};

const updateLiveBreak = {
  params: Joi.object().keys({
    id: Joi.string().required(),
  }),
  body: Joi.object(liveBreakScheema).fork(
    [
      "scheduledDateTime",
      "title",
      "category",
      "breakType",
      "description",
      "isBuyIn",
    ],
    (schema) => schema
  ),
};

const deleteLiveBreak = {
  params: Joi.object().keys({
    id: Joi.string().required(),
  }),
};

const startLiveBreak = {
  params: Joi.object().keys({
    id: Joi.string().required(),
  }),
};

const getLiveBreakById = {
  params: Joi.object().keys({
    id: Joi.string().required(),
  }),
};

const getLiveBreaks = {
  query: Joi.object().keys({
    scheduled: Joi.boolean(),
    category: Joi.string().valid(
      ...Object.keys(LiveBreakCategoriesAndSubCategories)
    ),
    breakType: Joi.string().valid(...Object.values(BreakTypesEnums)),
    userId: Joi.string().allow(""),
    isLive: Joi.boolean(),
    pageSize: Joi.number().integer().max(25),
    pageNumber: Joi.number().integer(),
    sortBy: Joi.string().allow(""),
  }),
};

const getLiveBreakCurrentUser = {
  query: Joi.object().keys({
    scheduled: Joi.boolean(),
    category: Joi.string().valid(
      ...Object.keys(LiveBreakCategoriesAndSubCategories)
    ),
    breakType: Joi.string().valid(...Object.values(BreakTypesEnums)),
    isLive: Joi.boolean(),
    pageSize: Joi.number().integer().max(25),
    pageNumber: Joi.number().integer(),
    sortBy: Joi.string().allow(""),
  }),
};

const getSubCategoriesForACategory = {
  body: Joi.object().keys({
    category: Joi.string()
      .valid(...Object.keys(LiveBreakCategoriesAndSubCategories))
      .required(),
  }),
};

const queryTeams = {
  query: Joi.object().keys({
    name: Joi.string().allow(""),
    pageSize: Joi.number().integer(),
    pageNumber: Joi.number().integer(),
  }),
};

const getDivisionsNames = {
  query: Joi.object().keys({
    name: Joi.string().allow(""),
    pageSize: Joi.number().integer(),
    pageNumber: Joi.number().integer(),
  }),
};

const getPurchasedSlotsForLiveBreakPublic = {
  query: Joi.object().keys({
    liveBreak: Joi.string().custom(parseObjectId).required(),
    seller: Joi.string().custom(mongoObjectId).required(),
    pageSize: Joi.number().integer().max(25),
    pageNumber: Joi.number().integer(),
  }),
};

const genericPagination = {
  query: Joi.object().keys({
    pageSize: Joi.number().integer().max(25),
    pageNumber: Joi.number().integer(),
  }),
};

module.exports = {
  createLiveBreak,
  updateLiveBreak,
  deleteLiveBreak,
  startLiveBreak,
  getLiveBreaks,
  getLiveBreakCurrentUser,
  getLiveBreakById,
  getSubCategoriesForACategory,
  queryTeams,
  getDivisionsNames,
  getPurchasedSlotsForLiveBreakPublic,
  genericPagination,
};
