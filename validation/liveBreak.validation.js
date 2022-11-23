const Joi = require('joi');
const { BreakTypesEnums } = require('../util/enums');

const createLiveBreak = {
  body: Joi.object().keys({
    action: Joi.string().required(),
    startDate: Joi.date().required(),
    title: Joi.string().required(),
    category: Joi.string().required(),
    breakType: Joi.string().required().valid(...BreakTypesEnums),
    slotsAvailable: Joi.number().required(),
    description: Joi.string().required(),
    buyInCost: Joi.number(),
  }),
};

module.exports = {
    createLiveBreak,
};
