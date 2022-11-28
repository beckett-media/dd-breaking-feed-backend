const { getSuccessObject } = require("../util/utils");
const getLiveBreak = require("./getLiveBreak");
const { IvsClient, StopStreamCommand } = require("@aws-sdk/client-ivs");
const httpStatus = require("http-status");
const ApiError = require("../util/ApiError");

async function stopLiveStream(liveBreakId, Parse) {
  let liveBreak = await getLiveBreak(liveBreakId, true, Parse);
  let arn = liveBreak.get("arn");
  const stopTime = new Date();
  const params = {
    channelArn: arn,
  };
  const command = new StopStreamCommand(params);
  const client = new IvsClient({ region: "us-east-1" });
  try {
    const data = await client.send(command);
  } catch (e) {
    if (e.name !== "ChannelNotBroadcasting") {
      throw new ApiError(httpStatus.BAD_REQUEST, e.message);
    }
  }
  //delete stream key from channel
  // try {
  //     await deleteStreamKey(arn);
  // } catch (e) {
  //     console.log(e);
  // }
  //delete the channel
  /*
    try {
        await deleteChannel(arn);
    } catch (e) {
        console.log(e);
        throw new Error(e);
    }
     */
  //turn off stream in database
  liveBreak.set("isLive", false);
  liveBreak.set("stopTime", stopTime);
  try {
    await liveBreak.save();
    return getSuccessObject(liveBreak.toJSON());
  } catch (e) {
    throw new ApiError(httpStatus.BAD_REQUEST, e.message);
  }
}

module.exports = stopLiveStream;
