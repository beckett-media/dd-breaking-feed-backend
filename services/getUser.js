// http://localhost:3000
// https://api.duedilly.co
const DUE_DILLY_SERVER_URL = 'https://api.duedilly.co';
const request = require('request-promise-native');
const { getErrorObject } = require('../util/utils');

async function getUser(payload) {
    const authToken = payload.headers.authToken;
    const appToken = payload.headers.appToken;

    const options = {
        url: DUE_DILLY_SERVER_URL + '/user/user-details',
        method: 'GET',
        headers: {
            'x-auth-token': authToken,
            'x-app-token': appToken,
            'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8'
        }
    }
    try {
        let body = await request(options);
        const responseData = JSON.parse(body);
        const { success, data } = responseData;
        const { user } = data;
        return {
            success, user
        }
    } catch (e) {
        try {
            return {
                success: false,
                user: JSON.parse(e.error)
            }
        } catch (e) {
            return {
                success: false,
                user: getErrorObject(e.message)
            }
        }
    }
}

module.exports = getUser;
