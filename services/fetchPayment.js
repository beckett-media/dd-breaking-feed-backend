// http://localhost:3000
// https://api.duedilly.co
const DUE_DILLY_SERVER_URL = 'https://api.duedilly.co';
const request = require('request-promise-native');
const { getErrorObject } = require('../util/utils');

async function fetchPayment(payload) {
    const authToken = payload.headers.authToken;
    const appToken = payload.headers.appToken;
    const amount = payload.amount;
    const paymentMethod = payload.paymentMethod;

    const options = {
        url: DUE_DILLY_SERVER_URL + '/pay/for-stripe',
        method: 'POST',
        headers: {
            'x-auth-token': authToken,
            'x-app-token': appToken,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            amount, paymentMethod
        })
    }

    try {
        const response = await request(options);
        const responseData = JSON.parse(response);
        return responseData;
    } catch (e) {
        try {
            return JSON.parse(e.error);
        } catch (e) {
            return {
                success: false
            }
        }
    }
}

module.exports = fetchPayment;
