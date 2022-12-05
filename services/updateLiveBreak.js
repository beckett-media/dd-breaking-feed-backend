const httpStatus = require("http-status");
const ApiError = require("../util/ApiError");
const { diffMinutes } = require("../util/time");
const { getSuccessObject } = require("../util/utils");
const getLiveBreak = require("./getLiveBreak");

async function updateLiveBreak(user, liveBreakId, payload, Parse) {
  let liveBreak = await getLiveBreak(liveBreakId, true, Parse);
  if (!liveBreak)
    throw new ApiError(httpStatus.BAD_REQUEST, "Live Break not found");

  let liveBreakCreator = liveBreak.get("userId");
  if (liveBreakCreator !== user.id)
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "you are not allowed to delete this live break."
    );

  const timeDiffInMinutes = diffMinutes(new Date(), liveBreak.get("scheduledDateTime"));

  if (timeDiffInMinutes < 60)
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Live Break is about to start!, You can't update it"
    );

    // || payload.slotsAvailable === undefined)
  if(payload.buyInCost === undefined )
  {
    liveBreak.set("buyInCost", undefined);
    // liveBreak.set("slotsAvailable", undefined);
  }

  await liveBreak.save(payload);
  liveBreak.set("liveBreakId", liveBreak.id);
  return getSuccessObject(liveBreak.toJSON());
}

module.exports = updateLiveBreak;
