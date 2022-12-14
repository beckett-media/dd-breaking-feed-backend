const { BrainTreeTransaction } = require("../mongoose-models");
const { ApiError } = require("../util/ApiError");

const createBrainTreeTransaction = async (body) => {
  const brainTreeTransaction = await BrainTreeTransaction.create(body);
  if (!brainTreeTransaction)
    throw new ApiError("Braintree Transaction not created");
  return brainTreeTransaction;
};

const queryTransactions = async (filter, options) => {
  return BrainTreeTransaction.paginate(filter, options);
};

module.exports = {
  createBrainTreeTransaction,
  queryTransactions,
};
