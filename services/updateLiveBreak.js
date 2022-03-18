const { getSuccessObject } = require('../util/utils');
const getLiveBreak = require('./getLiveBreak');

async function updateLiveBreak(payload, Parse) {
    let startDateTimestamp = payload.startDate; //UNIX Timestamp
    const liveBreakId = payload.liveBreakId;
    const liveBreakTitle = payload.title;
    if (liveBreakId === undefined) {
        console.log("Missing liveStreamId.");
        throw new Error("Missing liveStreamId.");
    } else {
        //Fetch live break object
        let liveBreak = await getLiveBreak(liveBreakId, true, Parse);
        if (liveBreak !== undefined) {
            if (startDateTimestamp !== undefined) {
                let startDate = new Date(startDateTimestamp * 1000);
                liveBreak.set("startDate", startDate);
            } else {
                //There wasn't a timestamp sent in, check database for one and send in response.
                let startDate = liveBreak.get("startDate");
                startDateTimestamp = startDate.getTime() / 1000;
            }
            if (liveBreakTitle !== undefined) {
                liveBreak.set("title", liveBreakTitle);
            }
            try {
                await liveBreak.save();
                liveBreak.set("liveBreakId", liveBreak.id);
                if (startDateTimestamp !== undefined) {
                    liveBreak.set("startDate", Number(startDateTimestamp)); //startDate will pass back to the client unix timestamp in seconds
                }
                return getSuccessObject(liveBreak.toJSON());
            } catch (e) {
                throw new Error(e.message);
            }
        } else {
            throw new Error("Could not find LiveBreak.");
        }
    }
}

module.exports = updateLiveBreak;
