const ObjectId = require("mongoose").Types.ObjectId;
const httpStatus = require("http-status");
const { BrainTreeTransaction } = require("../mongoose-models");
const { ApiError } = require("../util/ApiError");

const createBrainTreeTransaction = async (body) => {
  const brainTreeTransaction = await BrainTreeTransaction.create(body);
  if (!brainTreeTransaction)
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Braintree Transaction not created"
    );
  return brainTreeTransaction;
};

const queryTransactions = async (filter, options) => {
  return BrainTreeTransaction.paginate(filter, options);
};

const getBuyerOrders = async (user, query) => {
  const { liveBreakId, saleItemId, transactionId } = query;
  const matchFilter = {
    buyer: ObjectId(user.id),
    ...(liveBreakId && { liveBreak: liveBreakId }),
    ...(saleItemId && { saleItem: saleItemId }),
    ...(transactionId && { _id: ObjectId(transactionId) }),
  };
  const orders = await BrainTreeTransaction.aggregate([
    {
      $match: matchFilter,
    },
    {
      $lookup: {
        from: "SaleItem",
        localField: "saleItem",
        foreignField: "_id",
        as: "Items",
      },
    },
  ]);
  return orders;
};

const getSellerTransactions = async (user, query) => {
  const { liveBreakId, saleItemId, transactionId } = query;
  const matchFilter = {
    seller: ObjectId(user.id),
    ...(liveBreakId && { liveBreak: liveBreakId }),
    ...(saleItemId && { saleItem: saleItemId }),
    ...(transactionId && { _id: ObjectId(transactionId) }),
  };
  const orders = await BrainTreeTransaction.aggregate([
    {
      $match: matchFilter,
    },
    {
      $lookup: {
        from: "SaleItem",
        localField: "saleItem",
        foreignField: "_id",
        as: "Items",
      },
    },
  ]);
  return orders;
};

module.exports = {
  createBrainTreeTransaction,
  queryTransactions,
  getBuyerOrders,
  getSellerTransactions,
};
