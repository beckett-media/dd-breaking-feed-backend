const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const { stringConstants } = require("../util/constants");
const { paginate, toJSON } = require("./plugins");

const addressSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    streetAddress: {
      type: String,
      required: true,
    },
    streetAddress2: {
      type: String,
      required: false,
    },
    city: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    zipcode: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    isDefaultAddress: {
      type: Boolean,
      default: false,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: stringConstants.collectionNames.USER_COLLECTION,
      required: true,
    },
  },
  { timestamps: true, toJSON: { getters: true } }
);

addressSchema.plugin(paginate);
addressSchema.plugin(toJSON);

const Address = mongoose.model(
  stringConstants.collectionNames.ADDRESS_COLLECTION,
  addressSchema
);

module.exports.Address = Address;
