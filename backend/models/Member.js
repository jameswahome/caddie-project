//@ts-check
import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    level: {
      type: String,
      required: true,
      enum: [
        "beginner",
        "High Handicap",
        "Low Handicap",
        "Mid Handicap",
        "Scratch Golfer",
        "Professional",
      ],
      default: "beginner",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

const Member = mongoose.model("Member", memberSchema);

export default Member;
