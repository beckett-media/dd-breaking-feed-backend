const { getSaleItem } = require("../services/saleItem.service");

const updateSaleItemQuantityAfterSale = async (liveBreakItemId) => {
  const liveBreakItem = await getSaleItem(liveBreakItemId);
  liveBreakItem.set("quantity", liveBreakItem.get("quantity") - 1);
  await liveBreakItem.save();
  return liveBreakItem;
};

module.exports = {
  updateSaleItemQuantityAfterSale,
};
