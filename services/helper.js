const Parse = require("parse/node").Parse;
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

const isSaleItemCategory = (liveBreakCategory, saleItemCategory) => {
  return LiveBreakCategoriesAndSubCategories[liveBreakCategory].includes(
    saleItemCategory
  );
};

async function getSaleItem(objectId) {
  let query = new Parse.Query("SaleItem");
  try {
    const saleItem = await query.get(objectId);
    return saleItem;
  } catch (error) {
    throw new ApiError(httpStatus.BAD_REQUEST, error.message);
  }
}

const verifyCategoryWithBreakType = (category, breakType) =>
  LiveBreakCategoriesAndSubCategories[category].breakTypes.includes(breakType);

module.exports = {
  isLiveBreakDeletable,
  isSaleItemCategory,
  getSaleItem,
  verifyCategoryWithBreakType,
};
