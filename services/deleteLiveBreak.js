const { diffMinutes } = require('../util/time');
const { getErrorObject, getSuccessObject } = require('../util/utils');
const getLiveBreak = require('./getLiveBreak');

async function deleteLiveBreak(payload, Parse) {
    // A live break can only be deleted if items have not been purchased associated with the live break, and if the seller has not already started the live break.
    const liveBreakId = payload.liveBreakId;
    if (liveBreakId === undefined) {
        console.log("Missing liveStreamId.");
        throw new Error("Missing liveStreamId.");
    } else {
        //Fetch live break object
        let liveBreak = await getLiveBreak(liveBreakId, true, Parse);
        console.log(liveBreak.toJSON());
        if (liveBreak !== undefined) {
            // const timeDiffInMinutes = diffMinutes(new Date(), liveBreak.get("startDate"));
            const isLive = liveBreak.get("isLive");
            const hasSoldItems = liveBreak.get("soldItems");
            if (!isLive && !hasSoldItems) {
                try {
                    // await liveBreak.destroy();
                    return getSuccessObject({});
                } catch (e) {
                    console.log("Error deleting live break: " + e);
                    throw new Error("Error deleting sale item: " + e);
                }
            }
            return getErrorObject('Cannot delete as break is either live or has sold items');
        } else {
            throw new Error("LiveBreak does not exist.");
        }
    }
}

module.exports = deleteLiveBreak;
