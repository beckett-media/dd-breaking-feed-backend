const httpStatus = require("http-status");
const ApiError = require("../util/ApiError");
const { diffMinutes } = require("../util/time");
const { getSuccessObject } = require("../util/utils");
const getLiveBreak = require("./getLiveBreak");

async function updateLiveBreak(payload, Parse) {
  let startDateTimestamp = payload.startDate; //UNIX Timestamp
  const liveBreakId = payload.liveBreakId;
  if (liveBreakId === undefined) {
    console.log("Missing liveStreamId.");
    throw new Error("Missing liveStreamId.");
  } else {
    //Fetch live break object
    let liveBreak = await getLiveBreak(liveBreakId, true, Parse);
    if (liveBreak !== undefined) {
      delete payload.action;
      delete payload.liveBreakId;

      if (startDateTimestamp !== undefined) {
        payload.startDate = new Date(payload.startDate);
      }

      try {
        const timeDiffInMinutes = diffMinutes(
          new Date(),
          liveBreak.get("startDate")
        );

        if (timeDiffInMinutes < 60)
          throw new ApiError(
            httpStatus.BAD_REQUEST,
            "Live Break is about to start!, You can't update it"
          );

        await liveBreak.save(payload);

        liveBreak.set("liveBreakId", liveBreak.id);
        return getSuccessObject(liveBreak.toJSON());
      } catch (e) {
        throw new Error(e.message);
      }
    } else {
      throw new Error("Could not find LiveBreak.");
    }
  }
}

module.exports = updateLiveBreak;
