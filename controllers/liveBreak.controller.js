const catchAsync = require("../util/CatchAsync");
const liveBreakService = require("../services/liveBreak.service");
const brainTreeTransactionService = require("../services/brainTreeTransaction.service");
const {
  LiveBreakCategoriesWithBreakTypesMobileFormat,
  LiveBreakCategoriesAndSubCategories,
} = require("../util/enums");
const { getSuccessObject } = require("../util/utils");
const pick = require("../util/pick");
const { LiveBreak } = require("../mongoose-models");
const ApiError = require("../util/ApiError");

const createLiveBreak = catchAsync(async (req, res) => {
  const liveBreak = await liveBreakService.createLiveBreak(req.user, req.body);
  res.json(getSuccessObject({ liveBreak }));
});

const updateLiveBreak = catchAsync(async (req, res) => {
  const liveBreak = await liveBreakService.updateLiveBreak(
    req.user,
    req.params.id,
    req.body
  );
  res.json(getSuccessObject({ liveBreak }));
});

const deleteLiveBreak = catchAsync(async (req, res) => {
  await liveBreakService.deleteLiveBreak(req.user, req.params.id);
  res.json(getSuccessObject());
});

const getLiveBreakInfo = catchAsync(async (_req, res) => {
  const successObject = getSuccessObject(
    LiveBreakCategoriesWithBreakTypesMobileFormat
  );
  res.json(successObject);
});

const getSubCategoriesForACategory = catchAsync(async (req, res) => {
  res.json(
    getSuccessObject({
      subCategories:
        LiveBreakCategoriesAndSubCategories[req.body.category].subCategory,
    })
  );
});

const startLiveBreak = catchAsync(async (req, res) => {
  const liveBreak = await liveBreakService.startLiveBreak(
    req.params.id,
    req.user
  );
  res.json(getSuccessObject({ liveBreak }));
});

const stopLiveBreak = catchAsync(async (req, res) => {
  const liveBreak = await liveBreakService.stopLiveStream(
    req.params.id,
    req.user
  );
  res.json(getSuccessObject({ liveBreak }));
});

const getLiveBreaks = catchAsync(async (req, res) => {
  const liveBreaksResponse = await liveBreakService.getLiveBreaks(req.query);
  res.json(getSuccessObject({ liveBreaks: liveBreaksResponse }));
});

const getLiveBreakById = catchAsync(async (req, res) => {
  const liveBreak = await liveBreakService.getLiveBreakById(req.params.id);
  res.json(getSuccessObject({ liveBreak }));
});

const getLiveBreakCurrentUser = catchAsync(async (req, res) => {
  const liveBreaksResponse = await liveBreakService.getLiveBreakCurrentUser(
    req.user,
    req.query
  );
  res.json(getSuccessObject({ liveBreaks: liveBreaksResponse }));
});

const queryTeams = catchAsync(async (req, res) => {
  const teams = await liveBreakService.queryTeams(req.query);
  res.json(getSuccessObject({ teams }));
});

const getDivisionsNames = catchAsync(async (req, res) => {
  const divisions = await liveBreakService.getDivisionsNames(req.query);
  res.json(getSuccessObject({ divisions }));
});

const getPurchasedSlotsForLiveBreakPublic = catchAsync(async (req, res) => {
  const filter = pick(req.query, ["liveBreak", "seller"]);
  const options = pick(req.query, ["pageSize", "pageNumber", "sortBy"]);

  // fetch live break also
  const liveBreakPromise = LiveBreak.findById(filter.liveBreak).lean();

  const transactionPromise = brainTreeTransactionService.queryTransactions(
    filter,
    {
      ...options,
      select: {
        _id: 1,
      },
      populate: "buyer",
      populateSelect: {
        buyer: {
          username: 1,
          profilePicture: 1,
        },
      },
      paginationNotNeeded: true,
    }
  );

  const [liveBreak, transactions] = await Promise.all([
    liveBreakPromise,
    transactionPromise,
  ]);

  if (!liveBreak || filter.seller !== liveBreak._p_userInfo.split("$")[1]) {
    throw new ApiError(404, "Live break not found");
  }

  res.json(
    getSuccessObject({
      slotsInfo: {
        totalSlots: liveBreak.addedItems,
        soldSlots: liveBreak.soldItems,
        availableSlots: liveBreak.addedItems - liveBreak.soldItems,
      },
      soldSlots: transactions.results,
    })
  );
});

const getGeneralLiveBreaks = catchAsync(async (req, res) => {
  const liveBreaksResponse = await liveBreakService.getGeneralLiveBreaks(
    req.user,
    req.query
  );
  res.json(getSuccessObject({ liveBreaks: liveBreaksResponse }));
});

const getGeneralUpcomingBreaks = catchAsync(async (req, res) => {
  const liveBreaksResponse = await liveBreakService.getGeneralUpcomingBreaks(
    req.user,
    req.query
  );
  res.json(getSuccessObject({ liveBreaks: liveBreaksResponse }));
});

const getCurrentUserUpcomingBreaks = catchAsync(async (req, res) => {
  const liveBreaksResponse =
    await liveBreakService.getCurrentUserUpcomingBreaks(req.user, req.query);
  res.json(getSuccessObject({ liveBreaks: liveBreaksResponse }));
});

const getCurrentUserPastBreaks = catchAsync(async (req, res) => {
  const liveBreaksResponse = await liveBreakService.getCurrentUserPastBreaks(
    req.user,
    req.query
  );
  res.json(getSuccessObject({ liveBreaks: liveBreaksResponse }));
});

const getCurrentUserMissedBreaks = catchAsync(async (req, res) => {
  const liveBreaksResponse = await liveBreakService.getCurrentUserMissedBreaks(
    req.user,
    req.query
  );
  res.json(getSuccessObject({ liveBreaks: liveBreaksResponse }));
});

module.exports = {
  createLiveBreak,
  updateLiveBreak,
  deleteLiveBreak,
  getLiveBreakInfo,
  startLiveBreak,
  stopLiveBreak,
  getLiveBreaks,
  getLiveBreakCurrentUser,
  getLiveBreakById,
  getSubCategoriesForACategory,
  queryTeams,
  getDivisionsNames,
  getPurchasedSlotsForLiveBreakPublic,
  getGeneralLiveBreaks,
  getGeneralUpcomingBreaks,
  getCurrentUserUpcomingBreaks,
  getCurrentUserPastBreaks,
  getCurrentUserMissedBreaks,
};
