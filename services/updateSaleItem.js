const Parse = require("parse/node").Parse;
const getSaleItem = require('./getSaleItem');
const { getSuccessObject } = require('../util/utils');
const httpStatus = require('http-status');
const ApiError = require('../util/ApiError');

async function updateSaleItem(user, saleItemId, payload) {
    const objectId = saleItemId;
    const saleItem = await getSaleItem(objectId, Parse);
    if (!saleItem) {
        throw new ApiError(httpStatus.BAD_REQUEST, "Sale Item not found");
    }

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
