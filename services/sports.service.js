const { stringConstants } = require("../util/constants");

const getSportsCategories = async () => {
  return Object.values(stringConstants.sportsCategories);
};

module.exports = {
  getSportsCategories,
};
