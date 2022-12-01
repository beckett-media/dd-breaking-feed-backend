const httpStatus = require("http-status");
const Parse = require("parse/node").Parse;
const ApiError = require("../util/ApiError");
const { getSuccessObject } = require("../util/utils");

async function getLiveBreaks(body, query) {
  let { pageSize, pageNumber } = body;
  let { isLive, userId, sellerId, breakType, category, scheduledDateTime } =
    query;
  let liveBreakQuery = new Parse.Query("LiveBreak");

  if (userId) {
    liveBreakQuery.equalTo("userId", userId);
  }
  if (sellerId) {
    liveBreakQuery.equalTo("sellerId", sellerId);
  }
  if (breakType) {
    liveBreakQuery.equalTo("breakType", breakType);
  }
  if (category) {
    liveBreakQuery.equalTo("category", category);
  }
  if (scheduledDateTime) {
    liveBreakQuery.equalTo("scheduledDateTime", scheduledDateTime);
  }

  if (isLive === "true") {
    liveBreakQuery.equalTo("isLive", true);
    liveBreakQuery.descending("actualDateTime");
  }
  if (isLive === "false") {
    liveBreakQuery.equalTo("isLive", false);
    liveBreakQuery.exists("scheduledDateTime");
    liveBreakQuery.doesNotExist("actualDateTime");
    liveBreakQuery.descending("actualDateTime");
  }

  liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize));

  let breaks = queryResult.map((liveBreak) => liveBreak.toJSON());
  return getSuccessObject(breaks);
}

module.exports = getLiveBreaks;
