const httpStatus = require("http-status");
const Parse = require("parse/node").Parse;
const { LiveBreak, ChatMessage } = require("../classes");
const ApiError = require("../util/ApiError");
const { getSuccessObject } = require("../util/utils");

async function sendChatMessage(user, payload) {
  let liveBreak = new LiveBreak();
  liveBreak.id = payload.liveBreakId;
  let chatMessage = new ChatMessage();
  if (user.profilePicture) {
    chatMessage.set("userImageUrl", user.profilePicture);
  }
  try {
    await chatMessage.save({
      userId: user.id,
      userName: user.name,
      message: payload.chatMessage,
      liveBreak,
    });
    return getSuccessObject(chatMessage.toJSON());
  } catch (e) {
    throw new ApiError(httpStatus.BAD_REQUEST, e.message);
  }
}

async function getChatMessages(payload) {
  let liveBreak = new LiveBreak();
  let { pageSize, pageNumber } = payload;
  liveBreak.id = payload.liveBreakId;

  let query = new Parse.Query("ChatMessage");
  query.equalTo("liveBreak", liveBreak);
  query.descending("createdAt");
  query.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));

  try {
    let queryResult = await query.find({ useMasterKey: true });
    let messages = queryResult.map(function (chatMessage) {
      return chatMessage.toJSON();
    });
    return getSuccessObject(messages);
  } catch (error) {
    throw new ApiError(httpStatus.BAD_REQUEST, error.message);
  }
}

module.exports = {
  sendChatMessage,
  getChatMessages,
};
