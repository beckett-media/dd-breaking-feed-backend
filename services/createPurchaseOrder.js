async function createPurchaseOrder(user, saleItem) {
    let purchaseOrder = new PurchaseOrder();
    let price = saleItem.get("price");
    const formattedPrice = ((price) / 100).toFixed(2);
}

module.exports = createPurchaseOrder;
