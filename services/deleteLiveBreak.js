const ApiError = require("../util/ApiError");
const httpStatus = require("http-status");
const { getSuccessObject } = require("../util/utils");
const getLiveBreak = require("./getLiveBreak");

async function deleteLiveBreak(user, liveBreakId, Parse) {
  // A live break can only be deleted if items have not been purchased associated with the live break, and if the seller has not already started the live break.
  let liveBreak = await getLiveBreak(liveBreakId, true, Parse);
  if (!liveBreak)
    throw new ApiError(httpStatus.BAD_REQUEST, "Live Break not found");

  let liveBreakCreator = liveBreak.get("userId");
  if (liveBreakCreator !== user.id)
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "you are not allowed to delete this live break."
    );

  const isLive = liveBreak.get("isLive");
  const hasSoldItems = liveBreak.get("soldItems");
  if (!isLive && !hasSoldItems) {
    try {
      await liveBreak.destroy();
      return getSuccessObject({});
    } catch (e) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Error deleting sale item: " + e
      );
    }
  }

  throw new ApiError(
    httpStatus.BAD_REQUEST,
    "Cannot delete as break is either live or has sold items"
  );
}

module.exports = deleteLiveBreak;
