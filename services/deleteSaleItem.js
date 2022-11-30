const Parse = require("parse/node").Parse;
const getSaleItem = require('./getSaleItem');
const { getSuccessObject } = require('../util/utils');
const httpStatus = require('http-status');
const ApiError = require('../util/ApiError');

async function deleteSaleItem(user, saleItemId) {

    const saleItem = await getSaleItem(saleItemId, Parse);
    if (!saleItem) {
        throw new ApiError(httpStatus.BAD_REQUEST, "Item does not exist.");
    }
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
        //This item is already going through payment process
        // if (pendingBuyerId !== user.userName) {
            //someone other than this user is trying to purchase first - END THIS
        // }
    }
    try {
        await saleItem.destroy();
        return getSuccessObject({});
    } catch (e) {
        throw new ApiError(httpStatus.BAD_REQUEST, "Error deleting sale item: " + e);
    }
}

module.exports = deleteSaleItem;
