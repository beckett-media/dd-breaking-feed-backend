const Parse = require("parse/node").Parse;
const httpStatus = require("http-status");
const { IvsClient, StopStreamCommand } = require("@aws-sdk/client-ivs");
const createChannel = require("./createChannel");
const { getErrorObject, getPaginatedResponse } = require("../util/utils");
const ApiError = require("../util/ApiError");
const { diffMinutes } = require("../util/time");
const {
  isLiveBreakDeletable,
  verifyCategoryWithBreakType,
  getBreakSaleItems,
} = require("./helper");
const { LiveBreak, Divisions, User } = require("../classes");
const { liveBreakPublicFields, userPublicFields } = require("../util/enums");
const deleteStreamKey = require("./deleteStreamKey");
const deleteChannel = require("./deleteChannel");

Parse.useMasterKey = true;

async function getLiveBreakById(objectId) {
  let query = new Parse.Query("LiveBreak");
  query.include("userInfo");
  query.select(`${liveBreakPublicFields},${userPublicFields}`);

  try {
    const liveBreak = await query.get(objectId, { useMasterKey: true });
    return liveBreak;
  } catch (error) {
    if (error.code === 101) throw new ApiError(404, "Live break not found");
    throw error;
  }
}

async function createLiveBreak(user, payload) {
  // verfiy that scheduledDateTime should be 5 minutes greater than current time and consider time zone
  const scheduledDateTime = new Date(payload.scheduledDateTime);
  const currentTime = new Date();
  const diff = diffMinutes(currentTime, scheduledDateTime);
  if (diff < 5) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Scheduled date time should be 5 minutes greater than current time"
    );
  }

  // not greater than 2 weeks
  if (diff > 20160) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Scheduled date time should be less than 2 weeks"
    );
  }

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
      await liveBreak.save(
        {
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
        },
        { useMasterKey: true }
      );
      return getLiveBreakById(liveBreak.id);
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

async function updateBreakInfo(payload) {
  const { type = "", arn = "" } = payload;
  if (type === "start" || type === "end") {
    const query = new Parse.Query("LiveBreak");
    query.equalTo("arn", arn);
    const queryResult = await query.find({ useMasterKey: true });

    if (queryResult[0]) {
      const result =
        type === "start"
          ? await startLiveBreakAwsWebHook(queryResult[0])
          : await stopLiveStreamAwsWebHook(queryResult[0]);
      return result;
    } else {
      return getErrorObject("No Live Break Found");
    }
  } else {
    return getErrorObject("Invalid Type");
  }
}

async function updateLiveBreak(user, liveBreakId, payload) {
  // verfiy that scheduledDateTime should be 5 minutes greater than current time and consider time zone
  const scheduledDateTime = new Date(payload.scheduledDateTime);
  const currentTime = new Date();
  const diff = diffMinutes(currentTime, scheduledDateTime);
  if (diff < 5) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Scheduled date time should be 5 minutes greater than current time"
    );
  }

  // not greater than 2 weeks
  if (diff > 20160) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Scheduled date time should be less than 2 weeks"
    );
  }

  if (!verifyCategoryWithBreakType(payload.category, payload.breakType)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Please Select Break Type respective to Category"
    );
  }

  let liveBreak = await getLiveBreakById(liveBreakId);

  if (liveBreak.get("userInfo").id !== user._id)
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "You are not allowed to update this live break."
    );

  if (
    payload.category !== liveBreak.get("category") ||
    payload.breakType !== liveBreak.get("breakType")
  ) {
    // update this to fetch only the count of items
    let existingSaleItems = await getBreakSaleItems({ liveBreakId });
    if (existingSaleItems.length > 0) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "You can't update category or break type, when there are items already added to the break."
      );
    }
  }

  //can't update the break if it has already started
  if (liveBreak.get("startTime")) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "You can't update this live break, when it has already started."
    );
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

  await liveBreak.save(
    { ...payload, scheduledDateTime },
    { useMasterKey: true }
  );
  return getLiveBreakById(liveBreak.id);
}

async function deleteLiveBreak(user, liveBreakId) {
  // A live break can only be deleted if items have not been purchased associated with the live break, and if the seller has not already started the live break.
  let liveBreak = await getLiveBreakById(liveBreakId);
  if (!liveBreak)
    throw new ApiError(httpStatus.NOT_FOUND, "Live Break not found");

  if (liveBreak.get("userInfo").id !== user._id)
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "You are not allowed to delete this live break."
    );

  if (isLiveBreakDeletable(liveBreak)) {
    return liveBreak.destroy({ useMasterKey: true });
  }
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

  if (isLive?.toString() === "false") {
    liveBreakQuery.equalTo("isLive", false);
    liveBreakQuery.exists("scheduledDateTime");
    liveBreakQuery.doesNotExist("startTime");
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

  return liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find({ useMasterKey: true });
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
  if (isLive?.toString() === "false") {
    liveBreakQuery.equalTo("isLive", false);
    liveBreakQuery.exists("scheduledDateTime");
    liveBreakQuery.doesNotExist("startTime");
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

  return liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find({ useMasterKey: true });
}

async function stopLiveStream(liveBreakId, user) {
  let liveBreak = await getLiveBreakById(liveBreakId);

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
    await liveBreak.save({}, { useMasterKey: true });
    return getLiveBreakById(liveBreak.id);
  } catch (e) {
    throw new ApiError(httpStatus.BAD_REQUEST, e.message);
  }
}

async function stopLiveStreamAwsWebHook(liveBreak) {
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
  // await deleteStreamKey(arn);
  // await deleteChannel(arn);

  //turn off stream in database
  liveBreak.set("isLive", false);
  liveBreak.set("stopTime", stopTime);
  return liveBreak.save({}, { useMasterKey: true });
}

async function startLiveBreak(liveBreakId, user) {
  let nowDate = new Date();
  let liveBreak = await getLiveBreakById(liveBreakId);

  if (liveBreak.get("userInfo").id !== user._id)
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "You are not allowed to Update this live break."
    );

  await liveBreak.save(
    {
      isLive: true,
      startTime: nowDate,
    },
    { useMasterKey: true }
  );
  return getLiveBreakById(liveBreak.id);
}

async function startLiveBreakAwsWebHook(liveBreak) {
  return liveBreak.save(
    {
      isLive: true,
      startTime: new Date(),
    },
    { useMasterKey: true }
  );
}

const queryTeams = async (query) => {
  const { name, pageSize = 10, pageNumber = 1 } = query;
  const teamsQuery = new Parse.Query("Team");

  if (name) {
    teamsQuery.matches("longTeamName", name, "i");
  }
  return teamsQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find();
};

const getDivisionsNames = async (query) => {
  const { name, pageNumber = 1, pageSize = 10 } = query;
  const divisionQuery = new Parse.Query(Divisions);

  if (name) {
    divisionQuery.matches("lowerCasedName", name, "i");
  }

  return divisionQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find();
};

const getGeneralLiveBreaks = async (user, query) => {
  let { pageSize = 10, pageNumber = 1 } = query;

  let liveBreakQuery = new Parse.Query("LiveBreak");

  liveBreakQuery.equalTo("isLive", true);
  liveBreakQuery.exists("startTime");

  // filter out the current user's live breaks
  let currentUser = new User();
  currentUser.id = user.id;
  liveBreakQuery.notEqualTo("userInfo", currentUser);
  liveBreakQuery.include("userInfo");
  liveBreakQuery.ascending("scheduledDateTime");

  liveBreakQuery.select(`${liveBreakPublicFields},${userPublicFields}`);

  return liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find({ useMasterKey: true });
};

const getGeneralUpcomingBreaks = async (user, query) => {
  let { pageSize = 10, pageNumber = 1 } = query;
  let liveBreakQuery = new Parse.Query("LiveBreak");

  // filter out the current user's live breaks
  let currentUser = new User();
  currentUser.id = user.id;
  liveBreakQuery.equalTo("isLive", false);
  liveBreakQuery.doesNotExist("startTime");
  liveBreakQuery.notEqualTo("userInfo", currentUser);
  // scheduled time can be 10 minutes in the past to account for time difference
  liveBreakQuery.greaterThan(
    "scheduledDateTime",
    new Date(Date.now() - 600000)
  );
  liveBreakQuery.ascending("scheduledDateTime");
  liveBreakQuery.include("userInfo");
  liveBreakQuery.select(`${liveBreakPublicFields},${userPublicFields}`);

  return liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find({ useMasterKey: true });
};

const getCurrentUserUpcomingBreaks = async (user, query) => {
  let { pageSize = 10, pageNumber = 1 } = query;
  let liveBreakQuery = new Parse.Query("LiveBreak");
  let currentUser = new User();
  currentUser.id = user.id;
  liveBreakQuery.equalTo("userInfo", currentUser);
  liveBreakQuery.equalTo("isLive", false);
  liveBreakQuery.doesNotExist("startTime");
  liveBreakQuery.greaterThan(
    "scheduledDateTime",
    new Date(Date.now() - 600000)
  );
  liveBreakQuery.ascending("scheduledDateTime");
  liveBreakQuery.include("userInfo");
  liveBreakQuery.select(`${liveBreakPublicFields},${userPublicFields}`);
  liveBreakQuery.withCount();

  const breaks = await liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find({ useMasterKey: true });

  return {
    liveBreaks: breaks.results,
    count: breaks.count,
  };
};

const getCurrentUserPastBreaks = async (user, query) => {
  let { pageSize = 10, pageNumber = 1 } = query;
  let liveBreakQuery = new Parse.Query("LiveBreak");
  let currentUser = new User();
  currentUser.id = user.id;
  liveBreakQuery.equalTo("userInfo", currentUser);
  liveBreakQuery.equalTo("isLive", false);
  liveBreakQuery.exists("startTime");
  liveBreakQuery.descending("scheduledDateTime");
  liveBreakQuery.include("userInfo");
  liveBreakQuery.select(`${liveBreakPublicFields},${userPublicFields}`);

  return liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find({ useMasterKey: true });
};

const getCurrentUserMissedBreaks = async (user, query) => {
  let { pageSize = 10, pageNumber = 1 } = query;
  let liveBreakQuery = new Parse.Query("LiveBreak");
  let currentUser = new User();
  currentUser.id = user.id;
  liveBreakQuery.equalTo("userInfo", currentUser);
  liveBreakQuery.equalTo("isLive", false);
  liveBreakQuery.doesNotExist("startTime");
  liveBreakQuery.descending("scheduledDateTime");
  liveBreakQuery.include("userInfo");
  liveBreakQuery.select(`${liveBreakPublicFields},${userPublicFields}`);

  return liveBreakQuery
    .skip((pageNumber - 1) * Number(pageSize))
    .limit(Number(pageSize))
    .find({ useMasterKey: true });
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
  queryTeams,
  getDivisionsNames,
  getGeneralLiveBreaks,
  getGeneralUpcomingBreaks,
  getCurrentUserUpcomingBreaks,
  getCurrentUserPastBreaks,
  getCurrentUserMissedBreaks,
};
