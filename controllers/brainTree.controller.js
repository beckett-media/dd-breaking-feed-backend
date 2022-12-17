const pick = require("../util/pick");
const brainTreeService = require("../services/brainTree.service");
const brainTreeTransactionService = require("../services/brainTreeTransaction.service");
const { getSuccessObject } = require("../util/utils");
const catchAsync = require("../util/CatchAsync");

const getClientToken = catchAsync(async (req, res) => {
  const clientToken = await brainTreeService.getClientToken(req.body);
  res.json(getSuccessObject({ clientToken }));
});

const addPaymentMethod = catchAsync(async (req, res) => {
  const authTokens = {
    authToken: req.headers["x-auth-token"],
    appToken: req.headers["x-app-token"],
  };
  const paymentMethod = await brainTreeService.addPaymentMethod(
    authTokens,
    req.user,
    req.body.nonce
  );
  res.json(getSuccessObject(paymentMethod));
});

const getPaymentMethods = catchAsync(async (req, res) => {
  const options = pick(req.query, ["limit", "page", "sort"]);
  const paymentMethods = await brainTreeService.queryPaymentMethods(
    { user: req.user.id },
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

const chargeSaleItem = catchAsync(async (req, res) => {
  const paymentMethod = await brainTreeService.chargeSaleItem(
    req.user,
    req.body
  );
  res.json(getSuccessObject({ paymentMethod }));
});

const getTransactions = catchAsync(async (req, res) => {
  const filter = pick(req.query, ["buyer", "seller", "liveBreak", "oldItemId"]);
  const options = pick(req.query, ["limit", "page", "sort"]);
  const transactions = await brainTreeTransactionService.queryTransactions(
    filter,
    {
      ...options,
      populate: "paymentMethod",
      populateSelect: {
        paymentMethod: {
          cardholderName: 1,
          cardType: 1,
          last4: 1,
        },
      },
    }
  );
  res.json(getSuccessObject({ transactions: transactions.results }));
});

const getBuyerOrders = catchAsync(async (req, res) => {
  const orders = await brainTreeTransactionService.getBuyerOrders(
    req.user,
    req.query
  );
  res.json(getSuccessObject({ orders }));
});

const getSellerTransactions = catchAsync(async (req, res) => {
  const transactions = await brainTreeTransactionService.getSellerTransactions(
    req.user,
    req.query
  );
  res.json(getSuccessObject({ transactions }));
});

module.exports = {
  addPaymentMethod,
  getClientToken,
  chargeSaleItem,
  getPaymentMethods,
  getTransactions,
  getBuyerOrders,
  getSellerTransactions,
};
