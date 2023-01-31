const httpStatus = require("http-status");
const Parse = require("parse/node").Parse;
const { LiveBreak, SaleItem, Teams, Divisions, User } = require("../classes");
const ApiError = require("../util/ApiError");
const { getSuccessObject, getErrorObject } = require("../util/utils");
const { getLiveBreakById } = require("./liveBreak.service");
const { isSaleItemCategory } = require("./helper");
const processPayment = require("./processPayment");
const { getTeamById } = require("../helpers/team.helper");
const { getDivisionById } = require("../helpers/division.helper");
const {
  BreakTypesEnums,
  saleItemPublicFields,
  saleItemLiveBreakPublicFields,
  userPublicFields,
  saleItemTeamPublicFields,
  saleItemDivisionPublicFields,
} = require("../util/enums");

async function createSaleItem(user, payload) {
  const liveBreakId = payload.liveBreakId;
  delete payload.liveBreakId;
  const userRef = new User();
  const teamRef = new Teams();
  const teamId = payload.teamId;
  delete payload.teamId;
  const divisionRef = new Divisions();
  const divisionId = payload.divisionId;
  delete payload.divisionId;
  let teamOrDivision;

  userRef.id = user._id;

  let liveBreak = await getLiveBreakById(liveBreakId);

  if (liveBreak.get("userInfo").id !== user._id) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "This live break doesn't belongs to you."
    );
  }

  if (!isSaleItemCategory(liveBreak.get("category"), payload.itemCategory))
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Live Break and Sale Item Category mismatched"
    );
  let liveBreakRef = new LiveBreak();
  liveBreakRef.id = liveBreakId;

  if (
    liveBreak.get("breakType") === BreakTypesEnums.TeamBreak ||
    liveBreak.get("breakType") === BreakTypesEnums.DivisionBreak
  ) {
    // you must send teamId or divisionId if the category is team or division
    if (!teamId && !divisionId) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "You must send teamId or divisionId if the category is team or division"
      );
    }
  }

  if (teamId) {
    //you can only send teamId if live_break type is team
    if (liveBreak.get("breakType") !== BreakTypesEnums.TeamBreak) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `You can only send teamId if live_break type is ${BreakTypesEnums.TeamBreak}.`
      );
    }

    teamOrDivision = await getTeamById(teamId);
    teamRef.id = teamId;
  }
  if (divisionId) {
    //you can only send divisionId if live_break type is division
    if (liveBreak.get("breakType") !== BreakTypesEnums.DivisionBreak) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `You can only send divisionId if live_break type is ${BreakTypesEnums.DivisionBreak}.`
      );
    }

    teamOrDivision = await getDivisionById(divisionId);
    divisionRef.id = divisionId;
  }

  try {
    //based on quantity, create multiple sale items, use promise.all
    let quantity = payload.quantity;
    delete payload.quantity;
    const saleItemsPromises = [];
    for (let i = 0; i < quantity; i++) {
      let saleItem = new SaleItem();
      if (teamId) {
        saleItem.set("team", teamRef);
      }
      if (divisionId) {
        saleItem.set("division", divisionRef);
      }

      saleItemsPromises.push(
        saleItem.save(
          {
            ...payload,
            itemName: payload.itemName + " #" + (i + 1) + " of " + quantity,
            userInfo: userRef,
            sold: false,
            soldInBuyIn: false,
            liveBreak: liveBreakRef,
          },
          { useMasterKey: true }
        )
      );
    }
    let items = await Promise.all(saleItemsPromises);

    items = items.map((item) => {
      let itemObj = item.toJSON();
      if (teamOrDivision?.className === "Team") {
        itemObj.team = teamOrDivision.toJSON();
      } else if (teamOrDivision?.className === "Division") {
        itemObj.division = teamOrDivision.toJSON();
      }
      return itemObj;
    });

    return items;
  } catch (e) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Error creating sale item: " + e.message
    );
  }
}

async function updateSaleItem(user, saleItemId, payload) {
  let saleItem = await getSaleItem(saleItemId);

  if (saleItem.get("userInfo").id !== user._id) {
    throw new ApiError(httpStatus.FORBIDDEN, httpStatus.FORBIDDEN.toString());
  }

  const soldDate = saleItem.get("soldDate");
  if (soldDate) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Item is sold. You can not update this."
    );
  }
  if (saleItem.get("pendingBuyer_m")) {
    //This item is already going through payment process
    // if (pendingBuyer_m !== saleItem.get("userInfo").id) {
    //someone other than this user is trying to purchase first - END THIS
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "This item is pending a purchase."
    );
    // }
  }

  let liveBreak = await getLiveBreakById(saleItem.get("liveBreak").id);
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
    await saleItem.save(payload, { useMasterKey: true });
    return await getSaleItemApiCall(saleItem.id);
  } catch (e) {
    console.log("Error creating sale item: " + e);
    throw new Error("Error creating sale item: " + e);
  }
}

async function getBreakSaleItems(payload) {
  let {
    pageSize = 10,
    pageNumber = 1,
    liveBreakId,
    sortBy,
    showAvailableToBuy,
  } = payload;
  let liveBreak = new LiveBreak();
  liveBreak.id = liveBreakId;
  let query = new Parse.Query("SaleItem");
  query.equalTo("liveBreak", liveBreak);
  if (showAvailableToBuy) {
    query.equalTo("sold", false);
  }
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
    let saleItems = queryResult.map(function (saleItem) {
      return saleItem.toJSON();
    });
    return getSuccessObject({ saleItems });
  } catch (error) {
    throw new Error(error.message);
  }
}

async function getSaleItem(objectId, { useMasterKey = false } = {}) {
  let query = new Parse.Query("SaleItem");

  if (useMasterKey) {
    query.include("liveBreak");
    query.include("userInfo");
  }

  try {
    const result = await query.get(objectId, { useMasterKey });
    return result;
  } catch (error) {
    if (error.code === 101) throw new ApiError(404, "Sale item not found");
    throw error;
  }
}

async function getSaleItemApiCall(objectId) {
  let query = new Parse.Query("SaleItem");
  query.include("liveBreak");
  query.include("userInfo");
  query.include("team");
  query.include("division");
  query.select(
    `${saleItemPublicFields},${saleItemLiveBreakPublicFields},${userPublicFields}, ${saleItemTeamPublicFields}, ${saleItemDivisionPublicFields}`
  );
  try {
    const saleItem = await query.get(objectId, { useMasterKey: true });
    return getSuccessObject({ saleItem });
  } catch (error) {
    if (error.code === 101) throw new ApiError(404, "Sale item not found");
    throw error;
  }
}

async function deleteSaleItem(user, saleItemId) {
  const saleItem = await getSaleItem(saleItemId);
  if (saleItem.get("userInfo").id !== user._id) {
    throw new ApiError(httpStatus.FORBIDDEN, httpStatus.FORBIDDEN.toString());
  }

  const pendingBuyer_m = saleItem.get("pendingBuyer_m");
  if (saleItem.get("sold")) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "This item has already been sold. You can not delete this sale item."
    );
  }
  if (pendingBuyer_m) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "This item is pending a purchase."
    );
  }
  try {
    await saleItem.destroy({ useMasterKey: true });
    return getSuccessObject();
  } catch (error) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Error deleting sale item: " + error.message
    );
  }
}

module.exports = {
  deleteSaleItem,
  updateSaleItem,
  createSaleItem,
  getBreakSaleItems,
  getSaleItem,
  getSaleItemApiCall,
};
