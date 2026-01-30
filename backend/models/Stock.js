const mongoose = require("mongoose");

const stockSchema = new mongoose.Schema(
  {
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true
    },

    itemName: {
      type: String,
      required: true,
      trim: true
      // Example: Cotton Yarn, Finished T-Shirts
    },

    category: {
      type: String
      // Raw Material / Semi-Finished / Finished Goods
    },

    quantity: {
      type: Number,
      required: true,
      min: 0
    },

    unit: {
      type: String,
      required: true
      // kg / meters / pcs
    },

    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    remarks: {
      type: String
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Stock", stockSchema);
