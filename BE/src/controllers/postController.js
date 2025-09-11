import Post from "../models/postModel.js";
import mongoose from "mongoose";

import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }
    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    const publicUrl = `${req.protocol}://${req.get("host")}/uploads/${
      req.file.filename
    }`;
    const doc = await Post.create({
      title: title.trim(),
      content: content?.trim() || "",
      imageUrl: publicUrl,
      imageName: req.file.filename,
    });
    // Return light payload (image bytes skip)
    const imageUrl = `${req.protocol}://${req.get("host")}/api/posts/${
      doc._id
    }/image`;
    return res.status(201).json({
      _id: doc._id,
      title: doc.title,
      content: doc.content,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      imageUrl: doc.imageUrl,
    });
  } catch (err) {
    console.error("Create post error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json(posts); // includes imageUrl
  } catch (err) {
    console.error("Get posts error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post id" });
    }
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    return res.json(post);
  } catch (err) {
    console.error("Get post by id error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getPostImage = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post id" });
    }
    const post = await Post.findById(id).select("imageName");
    if (!post || !post.imageName) {
      return res.status(404).json({ message: "Image not found" });
    }
    const filePath = path.join(__dirname, "../uploads", post.imageName);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Image file missing on server" });
    }
    // Express res.sendFile sets proper Content-Type from extension automatically
    return res.sendFile(filePath);
  } catch (err) {
    console.error("Get post image error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


