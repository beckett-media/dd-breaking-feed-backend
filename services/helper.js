const httpStatus = require("http-status");
const Parse = require("parse/node").Parse;
const { LiveBreak } = require("../classes");
const ApiError = require("../util/ApiError");
const { LiveBreakCategoriesAndSubCategories } = require("../util/enums");

const isLiveBreakDeletable = (liveBreak) => {
  const soldItems = liveBreak.get("soldItems");
  const isLive = liveBreak.get("isLive");

  if (isLive) {
    throw new ApiError(httpStatus.BAD_REQUEST, "This live break is live");
  }

  if (soldItems) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "This live break has sold items"
    );
  }
  return true;
};

const isSaleItemSaleable = (saleItem) => {
  const liveBreak = saleItem.get("liveBreak");

  if (saleItem.get("quantity") <= 0) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Already Sold. Item is out of stock."
    );
  }

  if (liveBreak.get("actualDateTime") || liveBreak.get("isBuyIn")) {
    return true;
  }

  return false;
};

const isSaleItemCategory = (liveBreakCategory, saleItemCategory) =>
  LiveBreakCategoriesAndSubCategories[liveBreakCategory].subCategory.includes(
    saleItemCategory
  );

const verifyCategoryWithBreakType = (category, breakType) =>
  LiveBreakCategoriesAndSubCategories[category].breakTypes.includes(breakType);

async function getBreakSaleItems(payload) {
  let { liveBreakId } = payload;
  let liveBreak = new LiveBreak();
  liveBreak.id = liveBreakId;
  let query = new Parse.Query("SaleItem");
  query.equalTo("liveBreak", liveBreak);

  try {
    let queryResult = await query.find({ useMasterKey: true });

    let saleItems = queryResult.map(function (saleItem) {
      return saleItem.toJSON();
    });
    return saleItems;
  } catch (error) {
    throw new Error(error.message);
  }
}

const parseUserInfoObject = (user) => ({
  objectId: user._id,
  email: user.email,
  username: user.username,
  firstName: user.firstName,
  lastName: user.lastName,
  profilePicture: user.profilePicture || null,
  __type: "Object",
  className: "users",
});

module.exports = {
  isLiveBreakDeletable,
  isSaleItemCategory,
  verifyCategoryWithBreakType,
  isSaleItemSaleable,
  getBreakSaleItems,
  parseUserInfoObject,
};
