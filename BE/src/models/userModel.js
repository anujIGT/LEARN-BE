import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    imageUrl: { type: String }, // public URL (e.g., http://host/uploads/xyz.png)
    imageName: { type: String }, // stored filename (uploads/ me)
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
