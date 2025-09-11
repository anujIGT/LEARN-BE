import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, trim: true },
    imageUrl: { type: String }, 
        imageName: { type: String }, 
  },
  { timestamps: true }
);

export default mongoose.model("Post", postSchema);
