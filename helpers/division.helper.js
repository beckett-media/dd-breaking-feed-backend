const Parse = require("parse/node").Parse;

const getDivisionById = async (id) => {
  try {
    const division = await new Parse.Query("Division").get(id);
    return division;
  } catch (error) {
    if (error.code === 101) {
      throw new Error(httpStatus.NOT_FOUND, "Divison not found");
    }
    throw error;
  }
};

module.exports = {
  getDivisionById,
};
