const Parse = require("parse/node").Parse;

const classNames = {
  LiveBreak: "LiveBreak",
  SaleItem: "SaleItem",
  ChatMessage: "ChatMessage",
  Teams: "Teams",
  Divisions: "Divisions",
};

const LiveBreak = Parse.Object.extend("LiveBreak");
const SaleItem = Parse.Object.extend("SaleItem");
const ChatMessage = Parse.Object.extend("ChatMessage");
const Teams = Parse.Object.extend("Teams");
const Divisions = Parse.Object.extend("Divisions");

module.exports = {
  LiveBreak,
  SaleItem,
  ChatMessage,
  Teams,
  Divisions,
  classNames,
};
