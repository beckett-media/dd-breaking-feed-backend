const catchAsync = require("../util/CatchAsync");
const liveBreakService = require("../services/liveBreak.service");
const Parse = require("parse/node").Parse;

const LiveBreak = Parse.Object.extend("LiveBreak");

const createLiveBreak = catchAsync(async (req, res) => {
  const liveBreak = await liveBreakService.createLiveBreak(
    req.user,
    req.body,
    LiveBreak
  );
  res.json(liveBreak);
});

const updateLiveBreak = catchAsync(async (req, res) => {
  const liveBreak = await liveBreakService.updateLiveBreak(
    req.user,
    req.params.id,
    req.body,
    Parse
  );
  res.json(liveBreak);
});

const deleteLiveBreak = catchAsync(async (req, res) => {
  const liveBreak = await liveBreakService.deleteLiveBreak(
    req.user,
    req.params.id,
    Parse
  );
  res.json(liveBreak);
});

module.exports = {
  createLiveBreak,
  updateLiveBreak,
  deleteLiveBreak,
};
