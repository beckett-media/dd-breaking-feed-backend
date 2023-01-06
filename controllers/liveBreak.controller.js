const catchAsync = require("../util/CatchAsync");
const liveBreakService = require("../services/liveBreak.service");
const {
  LiveBreakCategoriesWithBreakTypesMobileFormat,
  LiveBreakCategoriesAndSubCategories,
} = require("../util/enums");
const { getSuccessObject } = require("../util/utils");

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
};
