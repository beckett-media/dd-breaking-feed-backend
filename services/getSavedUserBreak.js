const getUser = require('./getUser');
const { getSuccessObject } = require('../util/utils');

async function getSavedUserBreak(payload, Parse) {
    let { success, user } = await getUser(payload);
    if (!success) return user;
    let query = new Parse.Query('LiveBreak');
    query.equalTo("isLive", false);
    query.equalTo("userId", user.id);
    query.doesNotExist("actualDateTime"); //This stream has not gone live
    try {
        let queryResult = await query.find( {useMasterKey: true});
        let breaks = queryResult.map(function(liveBreak) {
            let scheduledDateTime = liveBreak.get("scheduledDateTime");
            if (scheduledDateTime !== undefined) {
                let dateTimeStamp = Math.floor(new Date(scheduledDateTime).getTime() / 1000);
                liveBreak.set("scheduledDateTime", Number(dateTimeStamp)); //scheduledDateTime will pass back to the client unix timestamp in seconds
            }
            return liveBreak.toJSON();
        });
        return getSuccessObject(breaks);
    } catch (error) {
        console.log(error.message);
        throw new Error(error.message);
    }
}

module.exports = getSavedUserBreak;
