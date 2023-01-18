const Parse = require("parse/node").Parse;
const { LiveBreak, ChatMessage } = require("../classes");
const { chatPublicFields } = require("../util/enums");

async function sendChatMessage(user, payload) {
  let liveBreak = new LiveBreak();
  liveBreak.id = payload.liveBreakId;
  let chatMessage = new ChatMessage();
  await chatMessage.save(
    {
      message: payload.message,
      messageType: payload.messageType,
      username: user.username,
      profilePicture: user.profilePicture,
      liveBreak,
      userId: user.id,
    },
    { useMasterKey: true }
  );
}

async function getChatMessages(payload) {
  let liveBreak = new LiveBreak();
  let { pageSize = 10, pageNumber = 1, sortBy } = payload;
  liveBreak.id = payload.liveBreakId;

  let query = new Parse.Query("ChatMessage");
  query.equalTo("liveBreak", liveBreak);
  query.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));
  query.select(`${chatPublicFields}`);

  if (sortBy) {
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
