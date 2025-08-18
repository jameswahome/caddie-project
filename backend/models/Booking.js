//@ts-check
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    caddieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Caddie",
    },
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
    },
    date: {
      type: Date,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["pending", "accepted", "rejected", "completed", "cancelled"],
      default: "pending",
    },
    price: {
      type: Number,
      required: true,
    },
    paymentStatus: {
      type: String,
      required: false,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    paymentId: {
      type: String,
      required: false,
    },
    paymentMethod: {
      type: String,
      required: false,
    },
    paymentDetails: {
      type: Object,
      required: false,
    },
    location: {
      type: String,
      required: false,
    },
    notes: {
      type: String,
      required: false,
    },
    reviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rating",
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
