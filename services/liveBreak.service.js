const Parse = require("parse/node").Parse;
const httpStatus = require("http-status");
const { IvsClient, StopStreamCommand } = require("@aws-sdk/client-ivs");
const createChannel = require("./createChannel");
const { getSuccessObject, getErrorObject } = require("../util/utils");
const ApiError = require("../util/ApiError");
const { diffMinutes } = require("../util/time");
const {
  isLiveBreakDeletable,
  verifyCategoryWithBreakType,
  getBreakSaleItems,
} = require("./helper");
const { LiveBreak, Divisions, User } = require("../classes");
const { liveBreakPublicFields, userPublicFields } = require("../util/enums");

async function getLiveBreakById(objectId) {
  let query = new Parse.Query("LiveBreak");
  query.include("userInfo");
  query.select(`${liveBreakPublicFields},${userPublicFields}`);
  const liveBreak = await query.get(objectId);
  return getSuccessObject({ liveBreak: liveBreak.toJSON() });
}

async function getLiveBreak(liveBreakId, internalUsage) {
  let query = new Parse.Query("LiveBreak");
  query.equalTo("objectId", liveBreakId);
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
}

async function createLiveBreak(user, payload) {
  //Creating a live break also creates a channel
  try {
    if (!verifyCategoryWithBreakType(payload.category, payload.breakType)) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Please Select Break Type respective to Category"
      );
    }
    let channel = await createChannel(user.username);
    let liveBreak = new LiveBreak();
    let userPointer = new User();
    userPointer.id = user._id;
    try {
      await liveBreak.save({
        ...payload,
        userInfo: userPointer,
        scheduledDateTime: new Date(payload.scheduledDateTime),
        playbackUrl: channel.playbackUrl,
        streamKey: channel.streamKey,
        ingestServer: channel.ingestServer,
        arn: channel.arn,
        isLive: false,
        soldItems: 0,
        addedItems: 0,
      });
      liveBreak = await getLiveBreakById(liveBreak.id);
      return getSuccessObject({ liveBreak });
    } catch (e) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Error creating live break: " + e.message
      );
    }
  } catch (e) {
    throw new ApiError(httpStatus.BAD_REQUEST, e.message);
  }
}

const updateBreakInfo = async (payload, LiveBreak) => {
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
};

async function startLiveBreak(liveBreakId, user) {
  let nowDate = new Date();
  let liveBreak = await getLiveBreak(liveBreakId, true);

  if (liveBreak.get("userInfo").id !== user._id)
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "You are not allowed to Update this live break."
    );

  await liveBreak.save({
    isLive: true,
    actualDateTime: nowDate,
  });
  liveBreak = await getLiveBreakById(liveBreak.id);
  return getSuccessObject({ liveBreak });
}

async function updateLiveBreak(user, liveBreakId, payload) {
  if (!verifyCategoryWithBreakType(payload.category, payload.breakType)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Please Select Break Type respective to Category"
    );
  }

  let liveBreak = await getLiveBreak(liveBreakId, true);

  if (liveBreak.get("userInfo").id !== user._id)
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "You are not allowed to Update this live break."
    );

  if (
    payload.category !== liveBreak.get("category") ||
    payload.breakType !== liveBreak.get("breakType")
  ) {
    let existingSaleItems = await getBreakSaleItems({ liveBreakId });
    if (existingSaleItems.length > 0) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "You can't update category or break type, when there are items already added to the break."
      );
    }
  }

  const timeDiffInMinutes = diffMinutes(
    new Date(),
    liveBreak.get("scheduledDateTime")
  );

  if (timeDiffInMinutes < 60) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Live Break is about to start!, You can't update it"
    );
  }

  await liveBreak.save(payload);
  liveBreak = await getLiveBreakById(liveBreak.id);
  return getSuccessObject({ liveBreak });
}

async function deleteLiveBreak(user, liveBreakId) {
  // A live break can only be deleted if items have not been purchased associated with the live break, and if the seller has not already started the live break.
  let liveBreak = await getLiveBreak(liveBreakId, true);
  if (!liveBreak)
    throw new ApiError(httpStatus.NOT_FOUND, "Live Break not found");

  if (liveBreak.get("userInfo").id !== user._id)
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "You are not allowed to delete this live break."
    );

  if (isLiveBreakDeletable(liveBreak)) {
    await liveBreak.destroy();
    return getSuccessObject({});
  }

  throw new ApiError(
    httpStatus.BAD_REQUEST,
    "Cannot delete the break, as it has sold items."
  );
}

async function getLiveBreaks(query) {
  let {
    isLive,
    userId,
    breakType,
    category,
    scheduled,
    pageSize = 10,
    pageNumber = 1,
    sortBy,
  } = query;
  let liveBreakQuery = new Parse.Query("LiveBreak");

  if (userId) {
    let userPointer = new User();
    userPointer.id = userId;
    liveBreakQuery.equalTo("userInfo", userPointer);
  }
  if (breakType) {
    liveBreakQuery.equalTo("breakType", breakType);
  }
  if (category) {
    liveBreakQuery.equalTo("category", category);
  }
  if (scheduled) {
    liveBreakQuery.greaterThan("scheduledDateTime", new Date());
  }

  if (isLive) {
    liveBreakQuery.equalTo("isLive", true);
  }

  if (!isLive && query.isLive) {
    liveBreakQuery.equalTo("isLive", false);
    liveBreakQuery.exists("scheduledDateTime");
    liveBreakQuery.doesNotExist("actualDateTime");
  }

  if (sortBy) {
    sortBy.split(",").forEach((sortOption) => {
      const [key, order] = sortOption.split(":");
      if (order.toLowerCase().trim() === "desc") {
        liveBreakQuery.descending(key);
      }
      if (order.toLowerCase().trim() === "asc") {
        liveBreakQuery.ascending(key);
      }
    });
  }

  liveBreakQuery.include("userInfo");
  liveBreakQuery.select(`${liveBreakPublicFields},${userPublicFields}`);

  let queryResult = await liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find();

  let breaks = queryResult.map((liveBreak) => liveBreak.toJSON());
  return getSuccessObject({ liveBreaks: breaks });
}

async function getLiveBreakCurrentUser(user, query) {
  let liveBreakQuery = new Parse.Query("LiveBreak");
  let {
    isLive,
    breakType,
    category,
    scheduled,
    pageSize = 10,
    pageNumber = 1,
    sortBy,
  } = query;

  let userPointer = new User();
  userPointer.id = user._id;

  liveBreakQuery.equalTo("userInfo", userPointer);

  if (breakType) {
    liveBreakQuery.equalTo("breakType", breakType);
  }
  if (category) {
    liveBreakQuery.equalTo("category", category);
  }
  if (isLive) {
    liveBreakQuery.equalTo("isLive", true);
  }
  if (!isLive && query.isLive) {
    liveBreakQuery.equalTo("isLive", false);
    liveBreakQuery.exists("scheduledDateTime");
    liveBreakQuery.doesNotExist("actualDateTime");
  }
  if (scheduled) {
    liveBreakQuery.greaterThan("scheduledDateTime", new Date());
  }

  if (sortBy) {
    sortBy.split(",").forEach((sortOption) => {
      const [key, order] = sortOption.split(":");
      if (order.toLowerCase().trim() === "desc") {
        liveBreakQuery.descending(key);
      }
      if (order.toLowerCase().trim() === "asc") {
        liveBreakQuery.ascending(key);
      }
    });
  }

  liveBreakQuery.include("userInfo");
  liveBreakQuery.select(`${liveBreakPublicFields},${userPublicFields}`);

  let queryResult = await liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find();

  let breaks = queryResult.map((liveBreak) => liveBreak.toJSON());
  return getSuccessObject({ liveBreaks: breaks });
}

async function stopLiveStream(liveBreakId, user) {
  let liveBreak = await getLiveBreak(liveBreakId, true);

  if (liveBreak.get("userInfo").id !== user._id)
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "You are not allowed to Update this live break."
    );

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
    liveBreak = await getLiveBreakById(liveBreak.id);

    return getSuccessObject({ liveBreak });
  } catch (e) {
    throw new ApiError(httpStatus.BAD_REQUEST, e.message);
  }
}

const queryTeams = async (query) => {
  const { name, pageSize = 10, pageNumber = 1 } = query;
  const teamsQuery = new Parse.Query("Team");

  if (name) {
    teamsQuery.matches("longTeamName", name, "i");
  }
  const queryResult = await teamsQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find();
  const teams = queryResult.map((team) => team.toJSON());
  return teams;
};

const getDivisionsNames = async (query) => {
  const { name, pageNumber = 1, pageSize = 10 } = query;
  const divisionQuery = new Parse.Query(Divisions);

  if (name) {
    divisionQuery.matches("lowerCasedName", name, "i");
  }

  const queryResult = await divisionQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find();
  const divisions = queryResult.map((team) => team.toJSON());
  return divisions;
};

module.exports = {
  createLiveBreak,
  updateBreakInfo,
  startLiveBreak,
  updateLiveBreak,
  deleteLiveBreak,
  getLiveBreaks,
  getLiveBreakById,
  getLiveBreakCurrentUser,
  stopLiveStream,
  getLiveBreak,
  queryTeams,
  getDivisionsNames,
};
