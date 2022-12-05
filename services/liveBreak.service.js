const Parse = require("parse/node").Parse;
const httpStatus = require("http-status");
const { IvsClient, StopStreamCommand } = require("@aws-sdk/client-ivs");
const createChannel = require("./createChannel");
const { getSuccessObject, getErrorObject } = require("../util/utils");
const ApiError = require("../util/ApiError");
const { LiveBreakCategoriesAndSubCategories } = require("../util/enums");
const { diffMinutes } = require("../util/time");
const { isLiveBreakDeletable } = require("./helper");

const verifyCategoryWithBreakType = (category, breakType) => {
  if (
    !LiveBreakCategoriesAndSubCategories[category].breakTypes.includes(
      breakType
    )
  )
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Please Select Break Type respective to Category"
    );
};

async function getLiveBreakById(objectId) {
  let query = new Parse.Query("LiveBreak");
  return query.get(objectId);
}

async function getLiveBreak(liveBreakId, internalUsage) {
  let query = new Parse.Query("LiveBreak");
  query.equalTo("objectId", liveBreakId);
  try {
    let queryResult = await query.find({ useMasterKey: true });
    //If internalUsage is true, return the full fat object. If for the client return JSON.
    if (internalUsage === true) {
      let liveBreak = queryResult[0];
      if (liveBreak !== undefined) {
        return liveBreak;
      }
      throw new ApiError(httpStatus.NOT_FOUND, "Live Break not found");
    } else {
      let breaks = queryResult.map(function (liveBreak) {
        return liveBreak.toJSON();
      });
      return breaks;
    }
  } catch (error) {
    throw new Error(error.message);
  }
}

async function createLiveBreak(user, payload, LiveBreak) {
  //Creating a live break also creates a channel
  try {
    verifyCategoryWithBreakType(payload.category, payload.breakType);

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
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Error creating live stream: " + e.message
      );
    }
  } catch (e) {
    throw new ApiError(httpStatus.BAD_REQUEST, e.message);
  }
}

const updateBreakInfo = async (payload, LiveBreak) => {
  try {
    const { type = "", arn = "" } = payload;
    if (type === "start" || type === "end") {
      const query = new Parse.Query("LiveBreak");
      query.equalTo("arn", arn);
      const queryResult = await query.find({ useMasterKey: true });
      const liveBreak =
        queryResult && queryResult[0] ? queryResult[0].toJSON() : {};
      const { objectId = "" } = liveBreak;
      if (objectId) {
        const result =
          type === "start"
            ? await startLiveBreak({ liveBreakId: objectId }, LiveBreak)
            : await stopLiveStream(objectId);
        return result;
      } else {
        return getErrorObject("No Live Break Found");
      }
    } else {
      return getErrorObject("Invalid Type");
    }
  } catch (e) {
    console.log(e.message);
  }
};

async function startLiveBreak(liveBreakId) {
  let nowDate = new Date();
  let liveBreak = await getLiveBreak(liveBreakId, true);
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

async function updateLiveBreak(user, liveBreakId, payload) {
  let liveBreak = await getLiveBreak(liveBreakId, true);
  if (!liveBreak)
    throw new ApiError(httpStatus.BAD_REQUEST, "Live Break not found");

  let liveBreakCreator = liveBreak.get("userId");
  if (liveBreakCreator !== user.id)
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "you are not allowed to delete this live break."
    );

  const timeDiffInMinutes = diffMinutes(
    new Date(),
    liveBreak.get("scheduledDateTime")
  );

  if (timeDiffInMinutes < 60)
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Live Break is about to start!, You can't update it"
    );

  // || payload.slotsAvailable === undefined)
  if (payload.buyInCost === undefined) {
    liveBreak.set("buyInCost", undefined);
    // liveBreak.set("slotsAvailable", undefined);
  }

  await liveBreak.save(payload);
  liveBreak.set("liveBreakId", liveBreak.id);
  return getSuccessObject(liveBreak.toJSON());
}

async function deleteLiveBreak(user, liveBreakId) {
  // A live break can only be deleted if items have not been purchased associated with the live break, and if the seller has not already started the live break.
  let liveBreak = await getLiveBreak(liveBreakId, true);
  if (!liveBreak)
    throw new ApiError(httpStatus.BAD_REQUEST, "Live Break not found");

  let liveBreakCreator = liveBreak.get("userId");
  if (liveBreakCreator !== user.id)
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "you are not allowed to delete this live break."
    );

  if (isLiveBreakDeletable(liveBreak)) {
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
    "Cannot delete as break is either live or with sold slots or has sold items"
  );
}

async function getLiveBreaks(body, query) {
  let { pageSize, pageNumber } = body;
  let { isLive, userId, sellerId, breakType, category, scheduledDateTime } =
    query;
  let liveBreakQuery = new Parse.Query("LiveBreak");

  if (userId) {
    liveBreakQuery.equalTo("userId", userId);
  }
  if (sellerId) {
    liveBreakQuery.equalTo("sellerId", sellerId);
  }
  if (breakType) {
    liveBreakQuery.equalTo("breakType", breakType);
  }
  if (category) {
    liveBreakQuery.equalTo("category", category);
  }
  if (scheduledDateTime) {
    liveBreakQuery.equalTo("scheduledDateTime", scheduledDateTime);
  }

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

  let queryResult = await liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find();

  let breaks = queryResult.map((liveBreak) => liveBreak.toJSON());
  return getSuccessObject(breaks);
}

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

async function stopLiveStream(liveBreakId) {
  let liveBreak = await getLiveBreak(liveBreakId, true);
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

module.exports = {
  verifyCategoryWithBreakType,
  createLiveBreak,
  updateBreakInfo,
  startLiveBreak,
  updateLiveBreak,
  deleteLiveBreak,
  getLiveBreaks,
  getLiveBreakById,
  getLiveBreakByUserId,
  stopLiveStream,
  getLiveBreak,
  updateUserWebhook: require("./updateUserWebhook"),
  checkPayment: require("./checkPayment"),
};
