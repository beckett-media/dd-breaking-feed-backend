const { getErrorObject } = require('../util/utils');
const startLiveBreak = require('./startLiveBreak');
const stopLiveStream = require('./stopLiveStream');

const updateBreakInfo = async (payload, Parse) => {
    try {
        console.log('###################');
        console.log('payload-------', payload);
        console.log('Parse----------', Parse);
        console.log('###################');
        const { type = '', arn = '' } = payload;
        if (type === 'start' || type === 'end') {
            const query = new Parse.Query('LiveBreak');
            query.equalTo('arn', arn);
            const queryResult = await query.find({ useMasterKey: true });
            const liveBreak = queryResult && queryResult[0] ? queryResult[0].toJSON() : {};
            const { objectId = '' } = liveBreak;
            console.log('###################');
            console.log('objectId-------', objectId);
            console.log('type-------', type);
            console.log('###################');
            if (objectId) {
                const result = type === 'start' ? await startLiveBreak({ liveBreakId: objectId }) : await stopLiveStream(objectId);
                return result;
            } else {
                return getErrorObject('No Live Break Found');
            }
        } else {
            return getErrorObject('Invalid Type');
        }
    } catch(e) {
        console.log('########ERROR_AT_CATCH###########');
        console.log(e.message);
        console.log('########ERROR_AT_CATCH###########');
    }
}

module.exports = updateBreakInfo;
