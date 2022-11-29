const catchAsync = require("../util/CatchAsync");
const saleItemService = require("../services/saleItem.service");
const Parse = require("parse/node").Parse;

const LiveBreak = Parse.Object.extend("LiveBreak");
const SaleItem = Parse.Object.extend("SaleItem");

const createSaleItem = catchAsync(async (req, res) => {
  const saleItem = await saleItemService.createSaleItem(
    req.user,
    req.body,
    LiveBreak,
    SaleItem
  );
  res.json(saleItem);
});

const updateSaleItem = catchAsync(async (req, res) => {
  const saleItem = await saleItemService.updateSaleItem(
    req.user,
    req.body,
    Parse
  );
  res.json(saleItem);
});

const deleteSaleItem = catchAsync(async (req, res) => {
  const saleItem = await saleItemService.deleteSaleItem(
    req.user,
    req.body,
    Parse
  );
  res.json(saleItem);
});

const getSaleItems = catchAsync(async (req, res) => {
  const saleItemsResponse = await saleItemService.getBreakSaleItems(
    req.body,
    LiveBreak,
    Parse
  );
  res.json(saleItemsResponse);
});

const purchaseSaleItem = catchAsync(async (req, res) => {
  const saleItemsResponse = await saleItemService.purchaseSaleItem(
    req.user,
    req.body,
    Parse
  );
  res.json(saleItemsResponse);
});

module.exports = {
  createSaleItem,
  updateSaleItem,
  deleteSaleItem,
  getSaleItems,
  purchaseSaleItem,
};
