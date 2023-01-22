const mongoose = require("mongoose");
const { paginate, toJSON } = require("./plugins");

const SaleIetmSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      auto: true,
    },
  },
  { timestamps: true, toJSON: { getters: true }, collection: "SaleItem" }
);

SaleIetmSchema.plugin(paginate);
SaleIetmSchema.plugin(toJSON);

const SaleItem = mongoose.model("SaleItem", SaleIetmSchema);

module.exports = SaleItem;
