const Parse = require("parse/node").Parse;
const httpStatus = require("http-status");
const ApiError = require("../util/ApiError");

const getDivisionById = async (id) => {
  try {
    const division = await new Parse.Query("Division").get(id);
    return division;
  } catch (error) {
    if (error.code === 101) {
      throw new ApiError(httpStatus.NOT_FOUND, "Division not found");
    }
    throw error;
  }
};

module.exports = {
  getDivisionById,
};
