const fetchPayment = require('./fetchPayment');
const getUser = require('./getUser');
const getSaleItem = require('./getSaleItem');
const { getErrorObject } = require('../util/utils');

const checkPayment = async (payload, Parse) => {
    const { success, user } = await getUser(payload);
    console.log('User Response ---------------', user);
    if (!success) return user;

    const objectId = payload.objectId;
    const saleItem = await getSaleItem(objectId, Parse);
    console.log('saleItem Response ---------------', saleItem);
    if (!saleItem) return getErrorObject('No Sale Item associated with ObjectId');

    const res = await fetchPayment(payload);
    console.log('Payment Response ---------------', res);
    const { success: resSuccess, data = {} } = res || {};
    const { paymentSuccess = false, paymentIntentId } = data;
    console.log('data Response ---------------', data);
    if (resSuccess && paymentSuccess) {
        const now = new Date();
        saleItem.set('buyerId', user.username);
        saleItem.set('soldDate', now);
        saleItem.set('paymentId', paymentIntentId);
        await saleItem.save();
        return res;
    } else {
        return res;
    }
}

module.exports = checkPayment;
