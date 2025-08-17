//@ts-check
import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema(
  {
    caddieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Caddie",
    },
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
    },
    rating: {
      type: Number,
      required: true,
    },
    comment: {
      type: String,
      required: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Rating = mongoose.model("Rating", ratingSchema);

export default Rating;
