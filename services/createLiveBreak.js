const getUser = require("./getUser");
const createChannel = require("./createChannel");
const { getSuccessObject } = require("../util/utils");

async function createLiveBreak(payload, LiveBreak) {
  //Creating a live break also creates a channel
  let {
    startDate: startDateTimestamp,
    title,
    category,
    breakType,
    slotsAvailable,
    description,
    buyInCost,
  } = payload;
  try {
    let { success, user: userObject } = await getUser(payload);
    if (!success) return userObject;
    let profilePic = userObject.profilePicture;
    let channel = await createChannel(userObject.username);
    let liveBreak = new LiveBreak();
    if (profilePic !== undefined) {
      liveBreak.set("sellerImageUrl", profilePic);
    }
    liveBreak.set("title", title);
    liveBreak.set("category", category);
    liveBreak.set("breakType", breakType);
    liveBreak.set("slotsAvailable", slotsAvailable);
    liveBreak.set("description", description);
    liveBreak.set("buyInCost", buyInCost);
    liveBreak.set("userId", userObject.id);
    liveBreak.set("sellerId", userObject.username);
    liveBreak.set("playbackUrl", channel.playbackUrl);
    liveBreak.set("streamKey", channel.streamKey);
    liveBreak.set("ingestServer", channel.ingestServer);
    liveBreak.set("arn", channel.arn);
    liveBreak.set("isLive", false);
    liveBreak.set("soldItems", false);
    if (startDateTimestamp !== undefined) {
      let startDate = new Date(startDateTimestamp * 1000);
      liveBreak.set("startDate", startDate);
    }
    try {
      await liveBreak.save();
      liveBreak.set("liveBreakId", liveBreak.id);
      if (startDateTimestamp !== undefined) {
        liveBreak.set("startDate", Number(startDateTimestamp)); //startDate will pass back to the client unix timestamp in seconds
      }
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
