async function getLiveBreak(liveBreakId, internalUsage, Parse) {
    let query = new Parse.Query('LiveBreak');
    query.equalTo("objectId", liveBreakId);
    try {
        let queryResult = await query.find( {useMasterKey: true});
        //If internalUsage is true, return the full fat object. If for the client return JSON.
        if (internalUsage === true) {
            let liveBreak = queryResult[0];
            if (liveBreak !== undefined) {
                return liveBreak;
            }
            return undefined;
        } else {
            let breaks = queryResult.map(function(liveBreak) {
                return liveBreak.toJSON();
            });
            return (breaks);
        }
    } catch (error) {
        throw new Error(error.message);
    }
}

module.exports = getLiveBreak;
