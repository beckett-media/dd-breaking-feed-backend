const httpStatus = require('http-status');
const ApiError = require('../util/ApiError');
const { getSuccessObject } = require('../util/utils');

async function getLiveBreaks(pageSize, pageNumber, Parse) {
    let queryForLive = new Parse.Query('LiveBreak');
    queryForLive.equalTo("isLive", true);
    queryForLive.descending("actualDateTime");

    let queryForScheduled = new Parse.Query('LiveBreak');
    queryForScheduled.equalTo("isLive", false);
    queryForScheduled.exists("scheduledDateTime");
    queryForScheduled.doesNotExist("actualDateTime");
    queryForScheduled.descending("actualDateTime");

    const mainQuery = Parse.Query.or(queryForLive, queryForScheduled);
    mainQuery.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));

    try {
        let queryResult = await mainQuery.find( {useMasterKey: true});
        let breaks = queryResult.map(function(liveBreak) {
            return liveBreak.toJSON();
        });
        return getSuccessObject(breaks);
    } catch (error) {
        throw new ApiError(httpStatus.BAD_REQUEST, error.message);
    }
}

module.exports = getLiveBreaks;
