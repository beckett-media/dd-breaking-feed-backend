const getSaleItem = require('./getSaleItem');
const { getSuccessObject } = require('../util/utils');
const httpStatus = require('http-status');
const ApiError = require('../util/ApiError');

async function deleteSaleItem(user, saleItemId) {
    const saleItem = await getSaleItem(saleItemId);
    if (user.id !== saleItem.get("userId")) {
        throw new ApiError(httpStatus.BAD_REQUEST, "You're not authorised for this.");
    }
    
    const pendingBuyerId = saleItem.get("pendingBuyerId");
    const soldDate = saleItem.get("soldDate");
    if (soldDate) {
        throw new ApiError(httpStatus.BAD_REQUEST, "This item has already been sold!");
    }
    if (pendingBuyerId) {
        throw new ApiError(httpStatus.BAD_REQUEST, "This item is pending a purchase.");
    }
    try {
        await saleItem.destroy();
        return getSuccessObject({});
    } catch (error) {
        throw new ApiError(httpStatus.BAD_REQUEST, "Error deleting sale item: " + error.message);
    }
}

module.exports = deleteSaleItem;
