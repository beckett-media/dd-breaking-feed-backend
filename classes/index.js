const Parse = require("parse/node").Parse;

const LiveBreak = Parse.Object.extend("LiveBreak");
const SaleItem = Parse.Object.extend("SaleItem");
const ChatMessage = Parse.Object.extend("ChatMessage");

module.exports = {
  LiveBreak,
  SaleItem,
  ChatMessage,
};
