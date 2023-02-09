const catchAsync = require("../util/CatchAsync");
const chatService = require("../services/chat.service.js");
const { getSuccessObject } = require("../util/utils");

const sendChatMessage = catchAsync(async (req, res) => {
  await chatService.sendChatMessage(req.user, req.body);
  res.json(getSuccessObject());
});

const getChatMessages = catchAsync(async (req, res) => {
  const chatMessages = (await chatService.getChatMessages(req.query)).reverse();
  res.json(getSuccessObject({ chatMessages }));
});

module.exports = {
  sendChatMessage,
  getChatMessages,
};
