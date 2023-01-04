const httpStatus = require("http-status");
const Parse = require("parse/node").Parse;
const { LiveBreak, ChatMessage, User } = require("../classes");
const ApiError = require("../util/ApiError");
const { chatPublicFields } = require("../util/enums");
const { getSuccessObject } = require("../util/utils");

async function sendChatMessage(user, payload) {
  let liveBreak = new LiveBreak();
  liveBreak.id = payload.liveBreakId;
  const userRef = new User();
  userRef.id = user._id;

  let chatMessage = new ChatMessage();

  try {
    await chatMessage.save({
      message: payload.chatMessage,
      liveBreak,
      userInfo: userRef,
    });
    return getSuccessObject({});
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
  query.include("userInfo");
  query.select(`${chatPublicFields}`);

  try {
    let queryResult = await query.find({ useMasterKey: true });
    let messages = queryResult.map(function (chatMessage) {
      return chatMessage.toJSON();
    });
    return getSuccessObject({ chatMessages: messages });
  } catch (error) {
    throw new ApiError(httpStatus.BAD_REQUEST, error.message);
  }
}

module.exports = {
  sendChatMessage,
  getChatMessages,
};
