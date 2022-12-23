const Parse = require("parse/node").Parse;

const getTeamById = async (id) => {
  const team = await new Parse.Query("Team").get(id);
  return team;
};

module.exports = {
  getTeamById,
};
