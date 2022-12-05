const createChannel = require("./createChannel");
const { getSuccessObject } = require("../util/utils");
const httpStatus = require("http-status");
const ApiError = require("../util/ApiError");
const { LiveBreakCategoriesAndSubCategories } = require("../util/enums");

async function createLiveBreak(user, payload, LiveBreak) {
  //Creating a live break also creates a channel
  try {
    if(payload.breakType){
      if(!(LiveBreakCategoriesAndSubCategories[payload.category].breakTypes.includes(payload.breakType)))
        throw new ApiError(httpStatus.BAD_REQUEST, "Please Select Break Type respective to Category")
    }

    let profilePic = user.profilePicture;
    let channel = await createChannel(user.username);
    let liveBreak = new LiveBreak();
    try {
      await liveBreak.save({
        ...payload,
        scheduledDateTime: new Date(payload.scheduledDateTime),
        userId: user.id,
        sellerId: user.username,
        playbackUrl: channel.playbackUrl,
        streamKey: channel.streamKey,
        ingestServer: channel.ingestServer,
        arn: channel.arn,
        isLive: false,
        soldItems: 0,
        addedItems: 0,
        sellerImageUrl: profilePic,
      });
      return getSuccessObject(liveBreak.toJSON());
    } catch (e) {
      throw new ApiError( httpStatus.BAD_REQUEST, "Error creating live stream: " + e.message);
    }
  } catch (e) {
    throw new ApiError(httpStatus.BAD_REQUEST, e.message);
  }
}

module.exports = createLiveBreak;
