const Parse = require("parse/node").Parse;
const { ChatMessage } = require("../classes");
const { chatPublicFields } = require("../util/enums");

async function sendChatMessage(user, payload) {
  let chatMessage = new ChatMessage();
  await chatMessage.save(
    {
      message: payload.message,
      messageType: payload.messageType,
      username: user.username,
      profilePicture: user.profilePicture,
      liveBreakId: payload.liveBreakId,
      userId: user.id,
    },
    { useMasterKey: true }
  );
}

async function getChatMessages(payload) {
  let { pageSize = 10, pageNumber = 1, sortBy } = payload;

  let query = new Parse.Query("ChatMessage");
  query.equalTo("liveBreakId", payload.liveBreakId);
  query.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));
  query.select(`${chatPublicFields}`);

  if (sortBy){
    sortBy.split(",").forEach((sortOption) => {
      const [key, order] = sortOption.split(":");
      if (order.toLowerCase().trim() === "desc") {
        query.descending(key);
      }
      if (order.toLowerCase().trim() === "asc") {
        query.ascending(key);
      }
    });
  }

  return query.find({ useMasterKey: true });
}

module.exports = {
  sendChatMessage,
  getChatMessages,
};
