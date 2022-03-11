const { getSuccessObject } = require('../util/utils');

const updateUserWebhook = async (payload, Parse) => {
    const { user = {} } = payload;
    const { id, profilePicture, username } = user;
    const query = new Parse.Query('LiveBreak');
    const chatQuery = new Parse.Query('ChatMessage');
    query.equalTo('userId', id);
    chatQuery.equalTo('userId', id);
    const queryResult = await query.find({ useMasterKey: true });
    const chatQueryResult = await chatQuery.find({ useMasterKey: true });

    const response = await queryResult.map(async liveBreak => {
        if (profilePicture || username) {
            if (profilePicture) liveBreak.set('sellerImageUrl', profilePicture);
            if (username) liveBreak.set('sellerId', username);
            await liveBreak.save();
            return true;
        }
        return false;
    });

    const chatResponse = await chatQueryResult.map(async chat => {
        if (profilePicture || username) {
            if (profilePicture) chat.set('userImageUrl', profilePicture);
            if (username) chat.set('userName', username);
            await chat.save();
            return true;
        }
        return false;
    });

    const result = await Promise.all(response);
    const chatResult = await Promise.all(chatResponse);
    return getSuccessObject(result);
}

module.exports = updateUserWebhook;
