const Parse = require("parse/node").Parse;
const httpStatus = require("http-status");
const { LiveBreak } = require("../classes");
const ApiError = require("../util/ApiError");
const { getSuccessObject } = require("../util/utils");

async function getChatMessages(payload) {
  let liveBreak = new LiveBreak();
  let { pageSize, pageNumber } = payload;
  liveBreak.id = payload.liveBreakId;

  let query = new Parse.Query("ChatMessage");
  query.equalTo("liveBreak", liveBreak);
  query.descending("createdAt");
  query.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));
  query.include('liveBreak');
  try {
    let queryResult = await query.find({ useMasterKey: true });
    let messages = queryResult.map(function (chatMessage) {
      return chatMessage.toJSON();
    });
    return getSuccessObject(messages);
  } catch (error) {
    throw new ApiError(httpStatus.BAD_REQUEST, error.message)
  }
}

module.exports = getChatMessages;
