const createChannel = require("./createChannel");
const { getSuccessObject } = require("../util/utils");
const httpStatus = require("http-status");
const ApiError = require("../util/ApiError");

async function createLiveBreak(user, payload, LiveBreak) {
  //Creating a live break also creates a channel
  try {
    let profilePic = user.profilePicture;
    let channel = await createChannel(user.username);
    let liveBreak = new LiveBreak();
    try {
      await liveBreak.save({
        ...payload,
        startDate: new Date(payload.startDate),
        userId: user.id,
        sellerId: user.username,
        playbackUrl: channel.playbackUrl,
        streamKey: channel.streamKey,
        ingestServer: channel.ingestServer,
        arn: channel.arn,
        isLive: false,
        soldItems: 0,
        soldSlots: 0,
        sellerImageUrl: profilePic,
      });

      liveBreak.set("liveBreakId", liveBreak.id);

      return getSuccessObject(liveBreak.toJSON());
    } catch (e) {
      throw new ApiError( httpStatus.BAD_REQUEST, "Error creating live stream: " + e.message);
    }
  } catch (e) {
    throw new ApiError(httpStatus.BAD_REQUEST, e.message);
  }
}

module.exports = createLiveBreak;
