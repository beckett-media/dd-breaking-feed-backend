const httpStatus = require("http-status");
const Parse = require("parse/node").Parse;
const { LiveBreak, SaleItem, Teams, Divisions } = require("../classes");
const ApiError = require("../util/ApiError");
const { getSuccessObject } = require("../util/utils");
const { getLiveBreak } = require("./liveBreak.service");
const { isSaleItemCategory } = require("./helper");
const processPayment = require("./processPayment");
const { getTeamById } = require("../helpers/team.helper");
const { getDivisionById } = require("../helpers/division.helper");
const { BreakTypesEnums } = require("../util/enums");

async function createSaleItem(user, payload) {
  const liveBreakId = payload.liveBreakId;
  delete payload.liveBreakId;
  const sellerId = user.username;
  const userId = user.id;

  let liveBreak = await getLiveBreak(liveBreakId, true);
  if (!isSaleItemCategory(liveBreak.get("category"), payload.itemCategory))
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Live Break and Sale Item Category mismatched"
    );
  let saleItem = new SaleItem();

  let liveBreakRef = new LiveBreak();
  liveBreakRef.id = liveBreakId;

  if (
    liveBreak.get("breakType") === BreakTypesEnums.TeamBreak ||
    liveBreak.get("breakType") === BreakTypesEnums.DivisionBreak
  ) {
    // you must send teamId or divisionId if the category is team or division
    if (!payload.teamId && !payload.divisionId) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "You must send teamId or divisionId if the category is team or division"
      );
    }
  }

  if (payload.teamId) {
    //you can only send teamId if live_break type is team
    if (liveBreak.get("breakType") !== BreakTypesEnums.TeamBreak) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `You can only send teamId if live_break type is ${BreakTypesEnums.DivisionBreak}.`
      );
    }

    await getTeamById(payload.teamId);
    let teamRef = new Teams();
    teamRef.id = payload.teamId;
    saleItem.set("team", teamRef);
    delete payload.teamId;
  }
  if (payload.divisionId) {
    //you can only send divisionId if live_break type is division
    if (liveBreak.get("breakType") !== BreakTypesEnums.DivisionBreak) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `You can only send divisionId if live_break type is ${BreakTypesEnums.DivisionBreak}.`
      );
    }

    await getDivisionById(payload.divisionId);
    let divisionRef = new Divisions();
    divisionRef.id = payload.divisionId;
    saleItem.set("division", divisionRef);
    delete payload.divisionId;
  }

  try {
    await saleItem.save({
      ...payload,
      userId,
      sellerId,
      available: true,
      liveBreak: liveBreakRef,
    });
    return getSuccessObject({ saleItem: saleItem.toJSON() });
  } catch (e) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Error creating sale item: " + e.message
    );
  }
}

async function updateSaleItem(user, saleItemId, payload) {
  const saleItem = await getSaleItem(saleItemId);
  const pendingBuyerId = saleItem.get("pendingBuyerId");
  const soldDate = saleItem.get("soldDate");
  if (soldDate) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "This item has already been sold!"
    );
  }
  if (pendingBuyerId) {
    //This item is already going through payment process
    if (pendingBuyerId !== user.userName) {
      //someone other than this user is trying to purchase first - END THIS
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "This item is pending a purchase."
      );
    }
  }

  let liveBreak = await getLiveBreak(saleItem.get("liveBreak").id, true);
  if (!isSaleItemCategory(liveBreak.get("category"), payload.itemCategory)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Live Break and Sale Item Category mismatched"
    );
  }

  if (
    liveBreak.get("breakType") === BreakTypesEnums.TeamBreak ||
    liveBreak.get("breakType") === BreakTypesEnums.DivisionBreak
  ) {
    // you must send teamId or divisionId if the category is team or division
    if (!payload.teamId && !payload.divisionId) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "You must send teamId or divisionId if the category is team or division"
      );
    }
  }

  if (payload.teamId) {
    //you can only send teamId if live_break type is team
    if (liveBreak.get("breakType") !== BreakTypesEnums.TeamBreak) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `You can only send teamId if live_break type is ${BreakTypesEnums.DivisionBreak}.`
      );
    }

    await getTeamById(payload.teamId);
    let teamRef = new Teams();
    teamRef.id = payload.teamId;
    saleItem.set("team", teamRef);
    delete payload.teamId;
  }
  if (payload.divisionId) {
    //you can only send divisionId if live_break type is division
    if (liveBreak.get("breakType") !== BreakTypesEnums.DivisionBreak) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `You can only send divisionId if live_break type is ${BreakTypesEnums.DivisionBreak}.`
      );
    }

    await getDivisionById(payload.divisionId);
    let divisionRef = new Divisions();
    divisionRef.id = payload.divisionId;
    saleItem.set("division", divisionRef);
    delete payload.divisionId;
  }

  try {
    await saleItem.save(payload);
    return getSuccessObject({ saleItem: saleItem.toJSON() });
  } catch (e) {
    console.log("Error creating sale item: " + e);
    throw new Error("Error creating sale item: " + e);
  }
}

async function getBreakSaleItems(payload) {
  let { pageSize, pageNumber, liveBreakId, sortBy } = payload;
  let liveBreak = new LiveBreak();
  liveBreak.id = liveBreakId;
  let query = new Parse.Query("SaleItem");
  query.equalTo("liveBreak", liveBreak);
  query.include(["team", "division"]);
  query.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));

  if (sortBy) {
    sortBy.split(",").forEach((sortOption) => {
      const [key, order] = sortOption.split(":");
      if (order.toLowerCase().trim() === "desc") {
        query.descending(key);
      }
      if (order.toLowerCase().trim() === "asc") {
        query.ascending(key);
      }
    });
  }

  try {
    let queryResult = await query.find({ useMasterKey: true });

    // const listedDateObject = saleItem.get("createdAt");
    // const soldDateObject = saleItem.get("soldDate");
    // const listedDate = parseInt(listedDateObject.getTime() / 1000, 10);
    // if (soldDateObject !== undefined) {
    //   const soldDate = parseInt(soldDateObject.getTime() / 1000, 10);
    //   saleItem.set("soldDate", soldDate);
    // }
    // saleItem.set("listedDate", listedDate);
    let saleItems = queryResult.map(function (saleItem) {
      return saleItem.toJSON();
    });
    return getSuccessObject({ saleItems });
  } catch (error) {
    throw new Error(error.message);
  }
}

async function getSaleItem(objectId) {
  let query = new Parse.Query("SaleItem");
  try {
    const saleItem = await query.get(objectId);
    return saleItem;
  } catch (error) {
    throw new ApiError(httpStatus.BAD_REQUEST, error.message);
  }
}

async function getSaleItemApiCall(objectId) {
  let query = new Parse.Query("SaleItem");
  query.include("liveBreak");
  try {
    const saleItem = await query.get(objectId);
    return getSuccessObject({ saleItem });
  } catch (error) {
    throw new ApiError(httpStatus.BAD_REQUEST, error.message);
  }
}

async function deleteSaleItem(user, saleItemId) {
  const saleItem = await getSaleItem(saleItemId);
  if (user.id !== saleItem.get("userId")) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "You're not authorised for this."
    );
  }

  const pendingBuyerId = saleItem.get("pendingBuyerId");
  const soldDate = saleItem.get("soldDate");
  if (soldDate) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "This item has already been sold!"
    );
  }
  if (pendingBuyerId) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "This item is pending a purchase."
    );
  }
  try {
    await saleItem.destroy();
    return getSuccessObject({});
  } catch (error) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Error deleting sale item: " + error.message
    );
  }
}

async function purchaseSaleItem(user, payload) {
  const userName = user.username;
  const objectId = payload.objectId;
  const saleItem = await getSaleItem(objectId);
  const pendingBuyerId = saleItem.get("pendingBuyerId");
  const soldDate = saleItem.get("soldDate");
  const liveBreak = saleItem.get("liveBreak");
  if (soldDate !== undefined) {
    throw new Error("This item has already been sold!");
  }
  if (pendingBuyerId !== undefined) {
    //This item is already going through payment process
    if (pendingBuyerId !== userName) {
      //someone other than this user is trying to purchase first - END THIS
      throw new Error("Failed. Someone else has beat you to this item!");
    }
  }
  //This user is now the pending buyer
  saleItem.set("pendingBuyerId", userName);
  await saleItem.save();
  if (liveBreak !== undefined) {
    const hasSoldItems = liveBreak.get("soldItems");
    if (!hasSoldItems) {
      liveBreak.set("soldItems", hasSoldItems + 1);
      await liveBreak.save();
    }
  }
  //Now we can charge the user with stripe
  try {
    const paymentResponse = await processPayment(user, saleItem);
    return getSuccessObject(paymentResponse);
  } catch (e) {
    saleItem.unset("pendingBuyerId");
    await liveBreak.save();
    return getSuccessObject(paymentResponse);
  }
  //Send receipt to buyer

  //Send notice to seller
}

module.exports = {
  deleteSaleItem,
  updateSaleItem,
  purchaseSaleItem,
  createSaleItem,
  getBreakSaleItems,
  getSaleItem,
  getSaleItemApiCall,
};
