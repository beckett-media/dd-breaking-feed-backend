const httpStatus = require("http-status");
const Parse = require("parse/node").Parse;
const { LiveBreak } = require("../classes");
const ApiError = require("../util/ApiError");
const { LiveBreakCategoriesAndSubCategories } = require("../util/enums");

const isLiveBreakDeletable = (liveBreak) => {
  const soldItems = liveBreak.get("soldItems");
  const isLive = liveBreak.get("isLive");
  // const soldSlots = liveBreak.get("soldSlots");

  if (isLive) return false;

  if (soldItems) return false;
  // if (soldItems || soldSlots) return false;

  return true;
};

const isSaleItemSaleable = (liveBreak, saleItem) => {

  if (saleItem.get("liveBreak").id !== liveBreak.id) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "LiveBreakItem does not belong to the LiveBreak"
    );
  }

  if (saleItem.get("quantity") <= 0) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `${saleItem.get("itemName")} is out of stock`
    );
  }

  const liveBreakStartTime = liveBreak.get("actualDateTime");

  if (liveBreakStartTime) {
    return true;
  }

  const isBuyIn = liveBreak.get("isBuyIn");

  if (isBuyIn) {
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

module.exports = {
  isLiveBreakDeletable,
  isSaleItemCategory,
  verifyCategoryWithBreakType,
  isSaleItemSaleable,
  getBreakSaleItems,
};
