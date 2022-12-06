const catchAsync = require("../util/CatchAsync");
const saleItemService = require("../services/saleItem.service");

const createSaleItem = catchAsync(async (req, res) => {
  const saleItem = await saleItemService.createSaleItem(
    req.user,
    req.body
  );
  res.json(saleItem);
});

const updateSaleItem = catchAsync(async (req, res) => {
  const saleItem = await saleItemService.updateSaleItem(
    req.user,
    req.params.saleItemId,
    req.body,
  );
  res.json(saleItem);
});

const deleteSaleItem = catchAsync(async (req, res) => {
  const saleItem = await saleItemService.deleteSaleItem(
    req.user,
    req.params.saleItemId,
  );
  res.json(saleItem);
});

const getSaleItems = catchAsync(async (req, res) => {
  const saleItemsResponse = await saleItemService.getBreakSaleItems(
    req.body,
  );
  res.json(saleItemsResponse);
});

const purchaseSaleItem = catchAsync(async (req, res) => {
  const saleItemsResponse = await saleItemService.purchaseSaleItem(
    req.user,
    req.body,
  );
  res.json(saleItemsResponse);
});

const getSaleItemById = catchAsync(async (req, res) => {
  const saleItemsResponse = await saleItemService.getSaleItem(
    req.params.saleItemId,
    true
  );
  res.json(saleItemsResponse);
});

module.exports = {
  createSaleItem,
  updateSaleItem,
  deleteSaleItem,
  getSaleItems,
  purchaseSaleItem,
  getSaleItemById
};
