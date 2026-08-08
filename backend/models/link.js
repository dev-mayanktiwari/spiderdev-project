import mongoose from "mongoose";

const linkSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    longUrl: { type: String, required: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

linkSchema.index({ userId: 1, createdAt: -1 }); // for "my links", newest first

export default mongoose.model("Link", linkSchema);
