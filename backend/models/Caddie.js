//@ts-check
import mongoose from "mongoose";

const Schema = mongoose.Schema;

const caddieSchema = new Schema(
  {
    characterIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "Character",
      },
    ],
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    rating: {
      type: Number,
      required: true,
      default: 5.0,
    },
    price: {
      type: Number,
      required: true,
      default: 2000,
    },
    bio: {
      type: String,
      required: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Caddie = mongoose.model("Caddie", caddieSchema);

export default Caddie;
