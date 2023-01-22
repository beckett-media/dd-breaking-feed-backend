const mongoose = require("mongoose");
const { paginate, toJSON, customFindOne } = require("./plugins");

const BrainTreeTransactionSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
    },
    saleItem: {
      type: String,
      ref: "SaleItem",
      required: true,
    },
    liveBreak: {
      type: String,
      ref: "LiveBreak",
      required: true,
    },
    paymentMethod: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BrainTreePaymentMethod",
      required: true,
    },
    transactionStatus: {
      type: String,
      required: true,
    },
    amount: {
      type: String,
      required: true,
    },
    address: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Address",
      required: true,
    },
  },
  { timestamps: true, toJSON: { getters: true } }
);

BrainTreeTransactionSchema.plugin(paginate);
BrainTreeTransactionSchema.plugin(toJSON);
BrainTreeTransactionSchema.plugin(customFindOne);

const BrainTreeTransaction = mongoose.model(
  "BrainTreeTransaction",
  BrainTreeTransactionSchema
);

module.exports = BrainTreeTransaction;
