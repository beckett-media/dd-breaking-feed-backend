const { getSuccessObject } = require('../util/utils');
const httpStatus = require('http-status');
const ApiError = require('../util/ApiError');
const getSaleItem = require('./getSaleItem');

async function updateSaleItem(user, saleItemId, payload) {
    const saleItem = await getSaleItem(saleItemId);
    const pendingBuyerId = saleItem.get("pendingBuyerId");
    const soldDate = saleItem.get("soldDate");
    if (soldDate) {
        throw new ApiError(httpStatus.BAD_REQUEST, "This item has already been sold!");
    }
    if (pendingBuyerId) {
        //This item is already going through payment process
        if (pendingBuyerId !== user.userName) {
            //someone other than this user is trying to purchase first - END THIS
            throw new ApiError(httpStatus.BAD_REQUEST, "This item is pending a purchase.");
        }
    }

    try {
        await saleItem.save(payload);
        return getSuccessObject(saleItem.toJSON());
    } catch (e) {
        console.log("Error creating sale item: " + e);
        throw new Error("Error creating sale item: " + e);
    }
}

module.exports = updateSaleItem;
