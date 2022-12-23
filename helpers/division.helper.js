const Parse = require("parse/node").Parse;

const getDivisionById = async (id) => {
  const division = await new Parse.Query("Division").get(id);
  return division;
};

module.exports = {
  getDivisionById,
};
