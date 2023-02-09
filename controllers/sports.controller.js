const { stringConstants } = require("../util/constants");
const { createResObject } = require("../util/utilFunctions");
const sportsService = require("../services/sports.service");

const getSportsCategories = async (_req, res) => {
  const sportsCategories = await sportsService.getSportsCategories();
  res
    .status(200)
    .send(
      createResObject(
        true,
        { sportsCategories },
        stringConstants.FETCH_SUCESSFUL
      )
    );
};

module.exports = {
  getSportsCategories,
};
