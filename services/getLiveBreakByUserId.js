const Parse = require("parse/node").Parse;
const { getSuccessObject } = require("../util/utils");

async function getLiveBreakByUserId(user, query) {
  let liveBreakQuery = new Parse.Query("LiveBreak");
  let { isLive, breakType, category, scheduledDateTime } = query;

  liveBreakQuery.equalTo("userId", user.id);

  if (breakType) {
    liveBreakQuery.equalTo("breakType", breakType);
  }
  if (category) {
    liveBreakQuery.equalTo("category", category);
  }
//   need to fix it yet
//   if (scheduledDateTime) {
//     liveBreakQuery.equalTo("scheduledDateTime", scheduledDateTime);
//   }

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

  let queryResult = await liveBreakQuery.find({ useMasterKey: true });
  let breaks = queryResult.map((liveBreak) => liveBreak.toJSON());
  return getSuccessObject(breaks);
}

module.exports = getLiveBreakByUserId;
