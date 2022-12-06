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
      .greater("now")
      .message("Date must be in future")
      .required(),
    title: Joi.string().required(),
    category: Joi.string()
      .required()
      .valid(...Object.keys(LiveBreakCategoriesAndSubCategories)),
    breakType: Joi.string().valid(...BreakTypesEnums),
    description: Joi.string().required(),
    buyInCost: Joi.number().min(1),
    // slotsAvailable: Joi.number().when("buyInCost", {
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
      .greater("now")
      .message("Date must be in future")
      .required(),
    title: Joi.string().required(),
    category: Joi.string()
      .required()
      .valid(...Object.keys(LiveBreakCategoriesAndSubCategories)),
    breakType: Joi.string().valid(...BreakTypesEnums),
    description: Joi.string().required(),
    buyInCost: Joi.number().min(1),
    // slotsAvailable: Joi.number().when("buyInCost", {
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
  body: Joi.object().keys({
    pageSize: Joi.number(),
    pageNumber: Joi.number(),
  }),
  query: Joi.object().keys({
    scheduled: Joi.boolean(),
    category: Joi.string().valid(
      ...Object.keys(LiveBreakCategoriesAndSubCategories)
    ),
    breakType: Joi.string().valid(...BreakTypesEnums),
    buyInCost: Joi.number().min(1),
    isLive: Joi.boolean(),
  }),
};

const getLiveBreakByUserId = {
  query: Joi.object().keys({
    scheduled: Joi.boolean(),
    category: Joi.string().valid(
      ...Object.keys(LiveBreakCategoriesAndSubCategories)
    ),
    breakType: Joi.string().valid(...BreakTypesEnums),
    buyInCost: Joi.number().min(1),
    isLive: Joi.boolean(),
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
};
