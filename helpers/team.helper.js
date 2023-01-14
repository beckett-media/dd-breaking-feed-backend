const httpStatus = require("http-status");
const ApiError = require("../util/ApiError");

const Parse = require("parse/node").Parse;

const getTeamById = async (id) => {
  try {
    const team = await new Parse.Query("Team").get(id);
    return team;
  } catch (error) {
    if (error.code === 101) {
      throw new ApiError(httpStatus.NOT_FOUND, "Team not found");
    }
    throw error;
  }
};

module.exports = {
  getTeamById,
};
