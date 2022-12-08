const catchAsync = require("../util/CatchAsync");
const chatService = require("../services/chat.service.js");

const sendChatMessage = catchAsync(async (req, res) => {
  const liveBreak = await chatService.sendChatMessage(
    req.user,
    req.body,
  );
  res.json(liveBreak);
});

const getChatMessages = catchAsync(async (req, res) => {
  const liveBreak = await chatService.getChatMessages(
    req.query
  );
  res.json(liveBreak);
});

module.exports = {
  sendChatMessage,
  getChatMessages,
};
