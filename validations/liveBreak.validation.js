const Joi = require("joi").extend(require("@joi/date"));
const {
  BreakTypesEnums,
  LiveBreakCategoriesAndSubCategories,
} = require("../util/enums");

const createLiveBreak = {
  body: Joi.object().keys({
    scheduledDateTime: Joi.date()
      .format("yyyy-MM-dd'T'HH:mm:ssZ")
      .iso()
      .greater(new Date().setMinutes(new Date().getMinutes() + 5))
      .less(new Date().setDate(new Date().getDate() + 2 * 7))
      .message(
        "Date should greater than 5 minutes and less than 2 weeks from now"
      )
      .required(),
    title: Joi.string().required(),
    category: Joi.string()
      .required()
      .valid(...Object.keys(LiveBreakCategoriesAndSubCategories)),
    breakType: Joi.string().valid(...BreakTypesEnums),
    description: Joi.string().required(),
    isBuyIn: Joi.boolean().required(),
    // slotsAvailable: Joi.number().when("isBuyIn", {
    //   is: Joi.exist(),
    //   then: Joi.number().required().min(1),
    //   otherwise: Joi.forbidden(),
    // }),
  }),
};

const updateLiveBreak = {
  params: Joi.object().keys({
    id: Joi.string().required(),
  }),
  body: Joi.object().keys({
    scheduledDateTime: Joi.date()
      .format("yyyy-MM-dd'T'HH:mm:ssZ")
      .iso()
      .greater(new Date().setMinutes(new Date().getMinutes() + 5))
      .less(new Date().setDate(new Date().getDate() + 2 * 7))
      .message(
        "Date should greater than 5 minutes and less than 2 weeks from now"
      )
      .required(),
    title: Joi.string().required(),
    category: Joi.string()
      .required()
      .valid(...Object.keys(LiveBreakCategoriesAndSubCategories)),
    breakType: Joi.string().valid(...BreakTypesEnums),
    description: Joi.string().required(),
    isBuyIn: Joi.boolean().required(),
    // slotsAvailable: Joi.number().when("isBuyIn", {
    //   is: Joi.exist(),
    //   then: Joi.number().required().min(1),
    //   otherwise: Joi.forbidden(),
    // }),
  }),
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
    liveBreakId: Joi.string().required(),
  }),
};

const getLiveBreaks = {
  query: Joi.object().keys({
    scheduled: Joi.boolean(),
    category: Joi.string().valid(
      ...Object.keys(LiveBreakCategoriesAndSubCategories)
    ),
    breakType: Joi.string().valid(...BreakTypesEnums),
    sellerId: Joi.string(),
    isLive: Joi.boolean(),
    pageSize: Joi.number(),
    pageNumber: Joi.number(),
  }),
};

const getLiveBreakByUserId = {
  query: Joi.object().keys({
    scheduled: Joi.boolean(),
    category: Joi.string().valid(
      ...Object.keys(LiveBreakCategoriesAndSubCategories)
    ),
    breakType: Joi.string().valid(...BreakTypesEnums),
    sellerId: Joi.string(),
    isLive: Joi.boolean(),
    pageSize: Joi.number(),
    pageNumber: Joi.number(),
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
    teamName: Joi.string().allow(""),
    pageSize: Joi.number(),
    pageNumber: Joi.number(),
  }),
};

const getDivisionsNames = {
  query: Joi.object().keys({
    name: Joi.string().allow(""),
    pageSize: Joi.number(),
    pageNumber: Joi.number(),
  }),
};

module.exports = {
  createLiveBreak,
  updateLiveBreak,
  deleteLiveBreak,
  startLiveBreak,
  getLiveBreaks,
  getLiveBreakByUserId,
  getLiveBreakById,
  getSubCategoriesForACategory,
  queryTeams,
  getDivisionsNames,
};
