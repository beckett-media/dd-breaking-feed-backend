const dayjs = require("dayjs");

function diffMinutes(date1, date2) {
  return dayjs(date2).diff(date1, "minute"); // Can use Math.floor or Math.ceil depends up to you
}

module.exports = {
  diffMinutes,
};
