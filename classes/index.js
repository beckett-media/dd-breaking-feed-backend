const Parse = require("parse/node").Parse;

const LiveBreak = Parse.Object.extend("LiveBreak");
const SaleItem = Parse.Object.extend("SaleItem");
const ChatMessage = Parse.Object.extend("ChatMessage");
const Teams = Parse.Object.extend("Team");
const Divisions = Parse.Object.extend("Division");
const User = Parse.Object.extend("users");

module.exports = {
  LiveBreak,
  SaleItem,
  ChatMessage,
  Teams,
  Divisions,
  User,
};
