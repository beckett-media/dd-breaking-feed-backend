const mongoose = require("mongoose");
const { paginate, toJSON } = require("./plugins");

const LiveBreakSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      auto: true,
    },
  },
  { timestamps: true, toJSON: { getters: true }, collection: "LiveBreak" }
);

LiveBreakSchema.plugin(paginate);
LiveBreakSchema.plugin(toJSON);

const LiveBreak = mongoose.model("LiveBreak", LiveBreakSchema);

module.exports = LiveBreak;
