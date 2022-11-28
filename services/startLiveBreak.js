const { getErrorObject, getSuccessObject } = require('../util/utils');

async function startLiveBreak(payload, LiveBreak) {
    const liveBreakId = payload.liveBreakId;
    let nowDate = new Date();
    let liveBreak = new LiveBreak();
    liveBreak.id = liveBreakId;
    liveBreak.set("isLive", true);
    liveBreak.set("actualDateTime", nowDate);
    try {
        await liveBreak.save();
        return getSuccessObject({});
    } catch (e) {
        return getErrorObject(e.message);
    }
}

module.exports = startLiveBreak;
