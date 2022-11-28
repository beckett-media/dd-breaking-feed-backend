const isLiveBreakDeletable = (liveBreak) => {
  const soldItems = liveBreak.get("soldItems");
  const isLive = liveBreak.get("isLive");
  const soldSlots = liveBreak.get("soldSlots");

  if (isLive) return false;

  if (soldItems || soldSlots) return false;

  return true;
};

module.exports = {
  isLiveBreakDeletable,
};
