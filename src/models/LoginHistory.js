import mongoose from "mongoose";

const loginHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    lastLogin: {
      type: Date,
      default: Date.now,
    },

    ipAddress: {
      type: String,
    },

    device: {
      type: String,
    },

    latitude: {
      type: Number,
    },

    longitude: {
      type: Number,
    },

    country: String,
    region: String,
    city: String,
  },
  { timestamps: true }
);

export default mongoose.model("LoginHistory", loginHistorySchema);
