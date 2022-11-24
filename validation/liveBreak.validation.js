const Joi = require("joi");
const { BreakTypesEnums } = require("../util/enums");

const createLiveBreak = {
  body: Joi.object().keys({
    action: Joi.string().required(),
    startDate: Joi.date().required(),
    title: Joi.string().required(),
    category: Joi.string().required(),
    breakType: Joi.string()
      .required()
      .valid(...BreakTypesEnums),
    slotsAvailable: Joi.number().required(),
    description: Joi.string().required(),
    buyInCost: Joi.number(),
  }),
};

const updateLiveBreak = {
  body: Joi.object().keys({
    liveBreakId: Joi.string().required(),
    action: Joi.string().required(),
    startDate: Joi.date(),
    title: Joi.string(),
    category: Joi.string(),
    breakType: Joi.string().valid(...BreakTypesEnums),
    slotsAvailable: Joi.number(),
    description: Joi.string(),
    buyInCost: Joi.number(),
  }),
};

const deleteLiveBreak = {
  body: Joi.object().keys({
    liveBreakId: Joi.string().required(),
    action: Joi.string().required(),
  }),
};

module.exports = {
  createLiveBreak,
  updateLiveBreak,
  deleteLiveBreak
};
