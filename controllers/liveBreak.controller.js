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

module.exports = {
  createLiveBreak,
};
