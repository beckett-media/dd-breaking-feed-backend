const { getErrorObject } = require('../util/utils');
const startLiveBreak = require('./startLiveBreak');
const stopLiveStream = require('./stopLiveStream');

const updateBreakInfo = async (payload, Parse, LiveBreak) => {
    try {
        const { type = '', arn = '' } = payload;
        if (type === 'start' || type === 'end') {
            const query = new Parse.Query('LiveBreak');
            query.equalTo('arn', arn);
            const queryResult = await query.find({ useMasterKey: true });
            const liveBreak = queryResult && queryResult[0] ? queryResult[0].toJSON() : {};
            const { objectId = '' } = liveBreak;
            if (objectId) {
                const result = type === 'start' ? await startLiveBreak({ liveBreakId: objectId }, LiveBreak) : await stopLiveStream(objectId, Parse);
                return result;
            } else {
                return getErrorObject('No Live Break Found');
            }
        } else {
            return getErrorObject('Invalid Type');
        }
    } catch(e) {
        console.log(e.message);
    }
}

module.exports = updateBreakInfo;
