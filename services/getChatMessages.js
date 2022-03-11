const { getSuccessObject, getErrorObject } = require('../util/utils');

async function getChatMessages(payload, pageSize, pageNumber, LiveBreak, Parse) {
    let liveBreak = new LiveBreak();
    liveBreak.id = payload.liveBreakId;

    let query = new Parse.Query('ChatMessage');
    query.equalTo("liveBreak", liveBreak);
    query.descending("createdAt");
    query.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));

    try {
        let queryResult = await query.find( {useMasterKey: true});
        let messages = queryResult.map(function(chatMessage) {
            let date = chatMessage.get("date");
            let unixDate = Math.floor(new Date(date).getTime() / 1000);
            let liveBreakId = chatMessage.get("liveBreak").id;
            chatMessage.set("date", unixDate);
            chatMessage.set("liveBreakId", liveBreakId);
            return chatMessage.toJSON();
        });
        return getSuccessObject(messages);
    } catch (error) {
        return getErrorObject(error.message);
    }
}

module.exports = getChatMessages;
