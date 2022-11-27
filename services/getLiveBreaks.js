const { getSuccessObject } = require('../util/utils');

async function getLiveBreaks(pageSize, pageNumber, Parse) {
    let queryForLive = new Parse.Query('LiveBreak');
    queryForLive.equalTo("isLive", true);
    queryForLive.descending("startTime");

    let queryForScheduled = new Parse.Query('LiveBreak');
    queryForScheduled.equalTo("isLive", false);
    queryForScheduled.exists("startDate");
    queryForScheduled.doesNotExist("startTime");
    queryForScheduled.descending("startTime");

    const mainQuery = Parse.Query.or(queryForLive, queryForScheduled);
    mainQuery.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));

    try {
        let queryResult = await mainQuery.find( {useMasterKey: true});
        let breaks = queryResult.map(function(liveBreak) {
            return liveBreak.toJSON();
        });
        return getSuccessObject(breaks);
    } catch (error) {
        throw new Error(error.message);
    }
}

module.exports = getLiveBreaks;
