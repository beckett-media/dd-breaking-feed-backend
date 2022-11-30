const httpStatus = require("http-status");
const Parse = require("parse/node").Parse;
const { LiveBreak, SaleItem } = require("../classes");
const ApiError = require("../util/ApiError");
const { getSuccessObject } = require("../util/utils");
const getLiveBreak = require("./getLiveBreak");

async function createSaleItem(user, payload) {
  const liveBreakId = payload.liveBreakId;
  delete payload.liveBreakId;
  const sellerId = user.username;
  const userId = user.id;

  let liveBreak = await getLiveBreak(liveBreakId, true, Parse);
  if (!liveBreak)
    throw new ApiError(httpStatus.BAD_REQUEST, "Live Break not found");

  let saleItem = new SaleItem();

  let liveBreakRef = new LiveBreak();
  liveBreakRef.id = liveBreakId;

  try {
    await saleItem.save({
      ...payload,
      userId,
      sellerId,
      available: true,
      liveBreak: liveBreakRef,
    });
    return getSuccessObject(saleItem.toJSON());
  } catch (e) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Error creating sale item: " + e.message
    );
  }
}

module.exports = createSaleItem;
