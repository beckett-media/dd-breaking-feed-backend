const pick = require("../util/pick");
const brainTreeService = require("../services/brainTree.service");
const brainTreeTransactionService = require("../services/brainTreeTransaction.service");
const {
  getSuccessObject,
  changeArrayOfObjectsKeysToKeyId,
} = require("../util/utils");
const catchAsync = require("../util/CatchAsync");

const getClientToken = catchAsync(async (req, res) => {
  const clientToken = await brainTreeService.getClientToken(req.body);
  res.json(getSuccessObject({ clientToken }));
});

const addPaymentMethod = catchAsync(async (req, res) => {
  const paymentMethod = await brainTreeService.addPaymentMethod(
    req.user,
    req.body.nonce,
    req.body.billingAddress
  );
  res.json(getSuccessObject(paymentMethod));
});

const makePaymentMethodDefault = catchAsync(async (req, res) => {
  const paymentMethod = await brainTreeService.makePaymentMethodDefault(
    req.user._id,
    req.params.paymentMethodId
  );
  res.json(getSuccessObject(paymentMethod));
});

const getPaymentMethods = catchAsync(async (req, res) => {
  const filter = pick(req.query, ["default"]);
  const options = pick(req.query, ["pageSize", "pageNumber", "sortBy"]);
  const paymentMethods = await brainTreeService.queryPaymentMethods(
    { ...filter, user: req.user.id },
    {
      ...options,
      select: {
        uniqueNumberIdentifier: 0,
        expirationYear: 0,
        expirationMonth: 0,
        token: 0,
      },
    }
  );
  res.json(getSuccessObject({ paymentMethods }));
});

const getDefaultPaymentMethod = catchAsync(async (req, res) => {
  let paymentMethod = await brainTreeService.findDefaultPaymentMethod(req.user);
  paymentMethod = {
    user: paymentMethod.user,
    cardholderName: paymentMethod.cardholderName,
    cardType: paymentMethod.cardType,
    last4: paymentMethod.last4,
    imageUrl: paymentMethod.imageUrl,
    default: paymentMethod.default,
    createdAt: paymentMethod.createdAt,
    updatedAt: paymentMethod.updatedAt,
    id: paymentMethod._id,
  };
  res.json(getSuccessObject(paymentMethod));
});

const purchaseSaleItem = catchAsync(async (req, res) => {
  const purcahsedDetails = await brainTreeService.purchaseSaleItem(
    req.user,
    req.body
  );
  res.json(getSuccessObject(purcahsedDetails));
});

const getPurchasedItems = catchAsync(async (req, res) => {
  const filter = pick(req.query, ["seller", "liveBreak"]);
  const options = pick(req.query, ["pageSize", "pageNumber", "sortBy"]);
  const transactions = await brainTreeTransactionService.queryTransactions(
    { ...filter, buyer: req.user.id },
    {
      ...options,
      select: {
        seller: 1,
        transactionId: 1,
        saleItem: 1,
        liveBreak: 1,
        transactionStatus: 1,
        amount: 1,
        address: 1,
        createdAt: 1,
        updatedAt: 1,
      },
      populate: "saleItem",
      populateSelect: {
        saleItem: {
          itemName: 1,
          price: 1,
          image: 1,
          itemCategory: 1,
        },
      },
    }
  );

  res.json(
    getSuccessObject({
      results: changeArrayOfObjectsKeysToKeyId(transactions.results, [
        "seller",
        "liveBreak",
        "address",
      ]),
      page: transactions.page,
      limit: transactions.limit,
      totalPages: transactions.totalPages,
      totalResults: transactions.totalResults,
    })
  );
});

const getPurchaseOrderDetails = catchAsync(async (req, res) => {
  const transaction =
    await brainTreeTransactionService.getBuyerTransactionDetails(
      req.params.orderId,
      req.user.id
    );
  res.json(getSuccessObject(transaction));
});

const getSellerSoldItems = catchAsync(async (req, res) => {
  const filter = pick(req.query, ["buyer", "liveBreak"]);
  const options = pick(req.query, ["pageSize", "pageNumber", "sortBy"]);
  const transactions = await brainTreeTransactionService.queryTransactions(
    { ...filter, seller: req.user.id },
    {
      ...options,
      select: {
        buyer: 1,
        transactionId: 1,
        saleItem: 1,
        liveBreak: 1,
        transactionStatus: 1,
        amount: 1,
        address: 1,
        createdAt: 1,
        updatedAt: 1,
      },
      populate: "saleItem",
      populateSelect: {
        saleItem: {
          itemName: 1,
          price: 1,
          image: 1,
          itemCategory: 1,
        },
      },
    }
  );
  res.json(
    getSuccessObject({
      results: changeArrayOfObjectsKeysToKeyId(transactions.results, [
        "buyer",
        "liveBreak",
        "address",
      ]),
      page: transactions.page,
      limit: transactions.limit,
      totalPages: transactions.totalPages,
      totalResults: transactions.totalResults,
    })
  );
});

const getSellerOrderDetails = catchAsync(async (req, res) => {
  const transaction =
    await brainTreeTransactionService.getSellerTransactionDetails(
      req.params.orderId,
      req.user.id
    );
  res.json(getSuccessObject(transaction));
});

module.exports = {
  addPaymentMethod,
  getClientToken,
  purchaseSaleItem,
  getPaymentMethods,
  getPurchasedItems,
  getSellerSoldItems,
  getPurchaseOrderDetails,
  getSellerOrderDetails,
  getDefaultPaymentMethod,
  makePaymentMethodDefault,
};
