const httpStatus = require("http-status");
const { BrainTreeTransaction } = require("../mongoose-models");
const ApiError = require("../util/ApiError");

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

const getBuyerTransactionDetails = async (id, userId) => {
  const details = await BrainTreeTransaction.customFindOne(
    { _id: id, buyer: userId },
    {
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
        paymentMethod: 1,
      },
      populate: "saleItem,seller,address,liveBreak,paymentMethod",
      populateSelect: {
        saleItem: {
          itemName: 1,
          price: 1,
          image: 1,
          itemCategory: 1,
        },
        seller: {
          firstName: 1,
          lastName: 1,
          email: 1,
          username: 1,
        },
        liveBreak: {
          title: 1,
          description: 1,
          image: 1,
          category: 1,
        },
        paymentMethod: {
          cardType: 1,
          last4: 1,
        },
        address: {
          streetAddress: 1,
          streetAddress2: 1,
          city: 1,
          state: 1,
          zipcode: 1,
          country: 1,
        },
      },
    }
  );

  if (!details)
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found with this id");
  return details;
};

const getSellerTransactionDetails = async (id, userId) => {
  const details = await BrainTreeTransaction.customFindOne(
    { _id: id, seller: userId },
    {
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
      populate: "saleItem,buyer,address,liveBreak",
      populateSelect: {
        saleItem: {
          itemName: 1,
          price: 1,
          image: 1,
          itemCategory: 1,
        },
        buyer: {
          username: 1,
        },
        liveBreak: {
          title: 1,
          description: 1,
          image: 1,
          category: 1,
        },
        address: {
          streetAddress: 1,
          streetAddress2: 1,
          city: 1,
          state: 1,
          zipcode: 1,
          country: 1,
        },
      },
    }
  );

  if (!details)
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found with this id");
  return details;
};

module.exports = {
  createBrainTreeTransaction,
  queryTransactions,
  getBuyerTransactionDetails,
  getSellerTransactionDetails,
};
