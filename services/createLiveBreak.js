const getUser = require("./getUser");
const createChannel = require("./createChannel");
const { getSuccessObject } = require("../util/utils");

async function createLiveBreak(payload, LiveBreak) {
  //Creating a live break also creates a channel
  try {
    let { success, user: userObject } = await getUser(payload);
    if (!success) return userObject;
    let profilePic = userObject.profilePicture;
    let channel = await createChannel(userObject.username);
    let liveBreak = new LiveBreak();
    let startDate = null;
      
    try {
      startDate = new Date(payload.startDate * 1000);
      delete payload.startDate;
      delete payload.headers;
      delete payload.action;
      await liveBreak.save({
        ...payload,
        startDate,
        userId: userObject.id,
        sellerId: userObject.username,
        playbackUrl: channel.playbackUrl,
        streamKey: channel.streamKey,
        ingestServer: channel.ingestServer,
        arn: channel.arn,
        isLive: false,
        soldItems: false,
        sellerImageUrl: profilePic
      });

      liveBreak.set("liveBreakId", liveBreak.id);
      liveBreak.set("startDate", Number(startDate)); //startDate will pass back to the client unix timestamp in seconds
      
      return getSuccessObject(liveBreak.toJSON());
    } catch (e) {
      console.log("Error creating channel: " + JSON.stringify(e.message));
      throw new Error("Error creating live stream: " + e.message);
    }
  } catch (e) {
    console.log("Error creating channel: " + JSON.stringify(e.message));
    throw new Error("Error creating channel: " + e.message);
  }
}

module.exports = createLiveBreak;
