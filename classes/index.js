const Parse = require("parse/node").Parse;

const LiveBreak = Parse.Object.extend("LiveBreak");
const SaleItem = Parse.Object.extend("SaleItem");

module.exports = {
    LiveBreak,
    SaleItem,
    Parse
}
