const catchAsync = require("../util/CatchAsync");
const chatService = require("../services/chat.service.js");
const Parse = require("parse/node").Parse;

const LiveBreak = Parse.Object.extend("LiveBreak");
const ChatMessage = Parse.Object.extend("ChatMessage");

const sendChatMessage = catchAsync(async (req, res) => {
  const liveBreak = await chatService.sendChatMessage(
    req.user,
    req.body,
    LiveBreak,
    ChatMessage
  );
  res.json(liveBreak);
});

const getChatMessages = catchAsync(async (req, res) => {
  const liveBreak = await chatService.getChatMessages(
    req.body,
    LiveBreak,
    Parse
  );
  res.json(liveBreak);
});

module.exports = {
  sendChatMessage,
  getChatMessages,
};
