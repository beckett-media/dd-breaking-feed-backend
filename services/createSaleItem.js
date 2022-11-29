const httpStatus = require("http-status");
const { LiveBreak } = require("../classes");
const ApiError = require("../util/ApiError");
const { getSuccessObject } = require("../util/utils");
const getLiveBreak = require("./getLiveBreak");
const {Parse, SaleItem} = require("../classes")

async function createSaleItem(user, payload) {
  const listedDate = new Date();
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
      listedDate,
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
