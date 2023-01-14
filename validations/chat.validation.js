const Joi = require("joi").extend(require("@joi/date"));

const sendChatMessage = {
  body: Joi.object().keys({
    liveBreakId: Joi.string().required(),
    chatMessage: Joi.string().required(),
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
