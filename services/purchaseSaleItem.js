const getUser = require('./getUser');
const getSaleItem = require('./getSaleItem');
const { getSuccessObject } = require('../util/utils');
const processPayment = require('./processPayment');

async function purchaseSaleItem(payload, Parse) {
    const { success, user } = await getUser(payload);
    if (!success) return user;
    const userName = user.username;

    const objectId = payload.objectId;
    const saleItem = await getSaleItem(objectId, Parse);
    const pendingBuyerId = saleItem.get("pendingBuyerId");
    const soldDate = saleItem.get("soldDate");
    const liveBreak = saleItem.get("liveBreak");
    if (soldDate !== undefined) {
        throw new Error("This item has already been sold!");
    }
    if (pendingBuyerId !== undefined) {
        //This item is already going through payment process
        if (pendingBuyerId !== userName) {
            //someone other than this user is trying to purchase first - END THIS
            throw new Error("Failed. Someone else has beat you to this item!");
        }
    }
    //This user is now the pending buyer
    saleItem.set("pendingBuyerId", userName);
    await saleItem.save();
    if (liveBreak !== undefined) {
        const hasSoldItems = liveBreak.get("soldItems");
        if (!hasSoldItems) {
            liveBreak.set("soldItems", true);
            await liveBreak.save();
        }
    }
    //Now we can charge the user with stripe
    try {
        const paymentResponse = await processPayment(user, saleItem);
        return getSuccessObject(paymentResponse);
    } catch (e) {
        saleItem.unset("pendingBuyerId");
        await liveBreak.save();
        return getSuccessObject(paymentResponse);
    }
    //Send receipt to buyer

    //Send notice to seller
}

module.exports = purchaseSaleItem;
