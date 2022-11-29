const ApiError = require("../util/ApiError");
const { getSuccessObject } = require("../util/utils");
const getLiveBreak = require("./getLiveBreak");

async function startLiveBreak(liveBreakId, Parse) {
  let nowDate = new Date();
  let liveBreak = await getLiveBreak(liveBreakId, true, Parse);
  try {
    await liveBreak.save({
      isLive: true,
      actualDateTime: nowDate,
    });
    return getSuccessObject(liveBreak.toJSON());
  } catch (e) {
    throw new ApiError(httpStatus.BAD_REQUEST, e.message);
  }
}

module.exports = startLiveBreak;
