const { getSuccessObject } = require('../util/utils');
const getLiveBreak = require('./getLiveBreak');

async function updateLiveBreak(payload, Parse) {
    let startDateTimestamp = payload.startDate; //UNIX Timestamp
    const liveBreakId = payload.liveBreakId;
    if (liveBreakId === undefined) {
        console.log("Missing liveStreamId.");
        throw new Error("Missing liveStreamId.");
    } else {
        //Fetch live break object
        let liveBreak = await getLiveBreak(liveBreakId, true, Parse);
        if (liveBreak !== undefined) {
            delete payload.action;
            delete payload.liveBreakId;
            if (startDateTimestamp !== undefined) {
                let startDate = new Date(startDateTimestamp * 1000);
                liveBreak.set("startDate", startDate);
                delete payload.startDate;
            }
            try {
                await liveBreak.save(payload);
                
                liveBreak.set("liveBreakId", liveBreak.id);
                
                let startDate = liveBreak.get("startDate");
                startDateTimestamp = startDate.getTime() / 1000;
                
                liveBreak.set("startDate", Number(startDateTimestamp)); //startDate will pass back to the client unix timestamp in seconds
                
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
