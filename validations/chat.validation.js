const Joi = require("joi").extend(require("@joi/date"));

const sendChatMessage = {
  body: Joi.object().keys({
    liveBreakId: Joi.string().required(),
    messageType: Joi.string()
      .valid("join", "left", "simple-message")
      .required(),
    message: Joi.when("messageType", {
      is: Joi.string().valid("join", "left"),
      then: Joi.string().valid("").allow(""),
      otherwise: Joi.string().min(1).max(140).required(),
    }),
  }),
};

const getChatMessages = {
  query: Joi.object().keys({
    liveBreakId: Joi.string().required(),
    pageSize: Joi.number().min(1).max(25),
    pageNumber: Joi.number().min(1),
    sortBy: Joi.string().allow(""),
  }),
};

module.exports = {
  sendChatMessage,
  getChatMessages,
};
