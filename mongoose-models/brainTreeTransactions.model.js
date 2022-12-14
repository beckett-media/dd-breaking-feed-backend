const mongoose = require("mongoose");
const { paginate, toJSON } = require("./plugins");

const BrainTreeTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    brainTreeTransactionId: {
      type: String,
      required: true,
    },
    soldItemId: {
      type: String,
      required: true,
    },
    paymentMethod: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BrainTreePaymentMethod",
      required: true,
    },
    brainTreeTransactionStatus: {
      type: String,
      required: true,
    },
    amount: {
      type: String,
      required: true,
    },
  },
  { timestamps: true, toJSON: { getters: true } }
);

BrainTreeTransactionSchema.plugin(paginate);
BrainTreeTransactionSchema.plugin(toJSON);

const BrainTreeTransaction = mongoose.model(
  "BrainTreeTransaction",
  BrainTreeTransactionSchema
);

module.exports = BrainTreeTransaction;
