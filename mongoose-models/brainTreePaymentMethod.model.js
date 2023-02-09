const mongoose = require("mongoose");
const { paginate, toJSON } = require("./plugins");

const PaymentMethodSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    cardholderName: {
      type: String,
      required: true,
    },
    expirationMonth: {
      type: String,
      required: true,
    },
    expirationYear: {
      type: String,
      required: true,
    },
    cardType: {
      type: String,
      required: true,
    },
    token: {
      type: String,
      required: true,
    },
    last4: {
      type: String,
      required: true,
    },
    uniqueNumberIdentifier: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
    },
    prepaid: {
      type: String,
    },
    debit: {
      type: String,
    },
    payroll: {
      type: String,
    },
    default: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true, toJSON: { getters: true } }
);

PaymentMethodSchema.plugin(paginate);
PaymentMethodSchema.plugin(toJSON);

const BrainTreePaymentMethod = mongoose.model(
  "BrainTreePaymentMethod",
  PaymentMethodSchema
);

module.exports = BrainTreePaymentMethod;
