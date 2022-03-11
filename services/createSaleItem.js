const getUser = require('./getUser');
const { getSuccessObject } = require('../util/utils');

async function createSaleItem(payload, LiveBreak, SaleItem) {
    let { success, user } = await getUser(payload);
    if (!success) return user;
    const listedDate = new Date();
    const liveBreakId = payload.liveBreakId;
    const sellerId = user.username;
    const userId = user.userId;
    const itemName = payload.itemName;
    const price = Number(payload.price);
    if (liveBreakId !== undefined && sellerId !== undefined && itemName !== undefined && price !== undefined) {
        let liveBreak = new LiveBreak();
        liveBreak.id = liveBreakId;
        let saleItem = new SaleItem();
        saleItem.set("itemName", itemName);
        saleItem.set("price", price);
        saleItem.set("liveBreak", liveBreak);
        saleItem.set("available", true);
        saleItem.set("listedDate", listedDate);
        saleItem.set("sellerId", sellerId);
        saleItem.set("userId", userId);
        try {
            await saleItem.save();
            return getSuccessObject({});
        } catch (e) {
            console.log("Error creating sale item: " + e);
            throw new Error("Error creating sale item: " + e);
        }
    } else {
        throw new Error("Invalid payload.");
    }
}

module.exports = createSaleItem;
