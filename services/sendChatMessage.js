const getUser = require('./getUser');
const { getSuccessObject, getErrorObject } = require('../util/utils');

async function sendChatMessage(payload, LiveBreak, ChatMessage) {
    const date = new Date();
    let liveBreak = new LiveBreak();
    const message = payload.chatMessage;
    liveBreak.id = payload.liveBreakId;
    const { success, user } = await getUser(payload);
    if (!success) return user;
    const userId = user.id;
    const userName = user.username;
    const profilePic = user.profilePicture;
    let chatMessage = new ChatMessage();
    chatMessage.set("userId", userId);
    chatMessage.set("userName", userName);
    chatMessage.set("chatMessage", message);
    chatMessage.set("liveBreak", liveBreak);
    chatMessage.set("date", date);
    if (profilePic !== undefined) {
        chatMessage.set("userImageUrl", profilePic);
    }
    try {
        await chatMessage.save();
        return getSuccessObject({});
    } catch (e) {
        return getErrorObject(e.message);
    }
}

module.exports = sendChatMessage;
