const Parse = require("parse/node").Parse;
const { getSuccessObject } = require('../util/utils');
const {LiveBreak} = require("../classes");

async function getBreakSaleItems(payload) {
    let {pageSize, pageNumber} = payload;
    const liveBreakId = payload.liveBreakId;
    let liveBreak = new LiveBreak();
    liveBreak.id = liveBreakId;
    let query = new Parse.Query('SaleItem');
    query.equalTo("liveBreak", liveBreak);
    query.include("liveBreak");
    query.descending("listedDate");
    query.skip((pageNumber - 1) * Number(pageSize)).limit(Number(pageSize));

    try {
        let queryResult = await query.find( {useMasterKey: true});
        let saleItems = queryResult.map(function(saleItem) {
            const listedDateObject = saleItem.get("listedDate");
            const soldDateObject = saleItem.get("soldDate");
            const listedDate = parseInt(listedDateObject.getTime() / 1000, 10);
            if (soldDateObject !== undefined) {
                const soldDate = parseInt(soldDateObject.getTime() / 1000, 10);
                saleItem.set("soldDate", soldDate);
            }
            saleItem.set("listedDate", listedDate);
            return saleItem.toJSON();
        });
        return getSuccessObject(saleItems);
    } catch (error) {
        throw new Error(error.message);
    }
}

module.exports = getBreakSaleItems;
