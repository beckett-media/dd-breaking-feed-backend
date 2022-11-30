const httpStatus = require("http-status");
const ApiError = require("../util/ApiError");
const Parse = require("parse/node").Parse;

async function getSaleItem(objectId) {
  let query = new Parse.Query("SaleItem");
  query.equalTo("objectId", objectId);
  query.include("liveBreak");
  try {
    let queryResult = await query.find({ useMasterKey: true });
    const saleItem = queryResult[0];
    if (!saleItem) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Sale Item not found");
    }
    return saleItem;
  } catch (error) {
    throw new ApiError(httpStatus.BAD_REQUEST, error.message);
  }
}

module.exports = getSaleItem;
