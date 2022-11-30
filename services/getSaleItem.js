const httpStatus = require("http-status");
const ApiError = require("../util/ApiError");
const Parse = require("parse/node").Parse;

async function getSaleItem(objectId) {
  let query = new Parse.Query("SaleItem");
  query.include("liveBreak");
  try {
    const saleItem = await query.get(objectId);
    return saleItem;
  } catch (error) {
      throw new ApiError(httpStatus.BAD_REQUEST, error.message);
  }
}

module.exports = getSaleItem;
