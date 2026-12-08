const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    foodName: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    expiry: {
      type: Date,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    details: {
      type: String,
    },
    status: {
      type: String,
      default: "Available",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Donation", donationSchema);
