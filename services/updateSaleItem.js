const getUser = require('./getUser');
const getSaleItem = require('./getSaleItem');
const { getSuccessObject } = require('../util/utils');

async function updateSaleItem(payload, Parse) {
    const { success, user } = await getUser(payload);
    if (!success) return user;
    if (user === undefined) {
        throw new Error("Failed to authenticate user.");
    }
    const objectId = payload.liveBreakId;
    if (objectId === undefined) {
        throw new Error("Missing objectId");
    }
    const saleItem = await getSaleItem(objectId, Parse);
    if (saleItem === undefined) {
        throw new Error("Item does not exist.");
    }
    const pendingBuyerId = saleItem.get("pendingBuyerId");
    const soldDate = saleItem.get("soldDate");
    if (soldDate !== undefined) {
        throw new Error("This item has already been sold!");
    }
    if (pendingBuyerId !== undefined) {
        //This item is already going through payment process
        if (pendingBuyerId !== userName) {
            //someone other than this user is trying to purchase first - END THIS
            throw new Error("This item is pending a purchase.");
        }
    }
    const itemName = payload.itemName;
    if (itemName !== undefined) {
        saleItem.set("itemName", itemName);
    }
    const price = Number(payload.price);
    if (price !== undefined) {
        saleItem.set("price", price);
    }
    try {
        await saleItem.save();
        return getSuccessObject({});
    } catch (e) {
        console.log("Error creating sale item: " + e);
        throw new Error("Error creating sale item: " + e);
    }
}

module.exports = updateSaleItem;
