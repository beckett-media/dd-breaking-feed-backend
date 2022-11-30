const httpStatus = require('http-status');
const { LiveBreak, ChatMessage } = require('../classes');
const ApiError = require('../util/ApiError');
const { getSuccessObject } = require('../util/utils');

async function sendChatMessage(user, payload) {
    let liveBreak = new LiveBreak();
    liveBreak.id = payload.liveBreakId;
    let chatMessage = new ChatMessage();
    if (user.profilePicture) {
        chatMessage.set("userImageUrl", user.profilePicture);
    }
    try {
        await chatMessage.save({
            userId: user.id,
            userName: user.name,
            message: payload.chatMessage,
            liveBreak,
        });
        return getSuccessObject(chatMessage.toJSON());
    } catch (e) {
        throw new ApiError(httpStatus.BAD_REQUEST, e.message);
    }
}

module.exports = sendChatMessage;
