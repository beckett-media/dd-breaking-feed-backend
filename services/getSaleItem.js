async function getSaleItem(objectId, Parse) {
    let query = new Parse.Query('SaleItem');
    query.equalTo("objectId", objectId);
    try {
        let queryResult = await query.find({useMasterKey: true});
        const saleItem = queryResult[0];
        if (saleItem !== undefined) {
            return saleItem;
        } else {
            return undefined;
        }
    } catch (error) {
        throw new Error(error.message);
    }
}

module.exports = getSaleItem;
