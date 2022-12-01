const Parse = require("parse/node").Parse;

async function getLiveBreakById(objectId) {
  let query = new Parse.Query("LiveBreak");
  return query.get(objectId);
}

module.exports = getLiveBreakById;
