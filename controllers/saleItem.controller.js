const catchAsync = require("../util/CatchAsync");
const saleItemService = require("../services/saleItem.service");
const { getSuccessObject } = require("../util/utils");

const createSaleItem = catchAsync(async (req, res) => {
  const items = await saleItemService.createSaleItem(req.user, req.body);
  res.send(getSuccessObject({ saleItems: items }));
});

const updateSaleItem = catchAsync(async (req, res) => {
  const saleItem = await saleItemService.updateSaleItem(
    req.user,
    req.params.saleItemId,
    req.body
  );
  res.json(saleItem);
});

const deleteSaleItem = catchAsync(async (req, res) => {
  const saleItem = await saleItemService.deleteSaleItem(
    req.user,
    req.params.saleItemId
  );
  res.json(saleItem);
});

const getSaleItems = catchAsync(async (req, res) => {
  const saleItemsResponse = await saleItemService.getBreakSaleItems(req.query);
  res.json(saleItemsResponse);
});

const getSaleItemById = catchAsync(async (req, res) => {
  const saleItemsResponse = await saleItemService.getSaleItemApiCall(
    req.params.saleItemId
  );
  res.json(saleItemsResponse);
});

module.exports = {
  createSaleItem,
  updateSaleItem,
  deleteSaleItem,
  getSaleItems,
  getSaleItemById,
};
