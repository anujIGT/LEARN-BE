import User from "../models/userModel.js";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "../uploads");

// GET /api/users
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json(users);
  } catch (err) {
    console.error("Get users error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// POST /api/users
export const createUser = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }
    const newUser = await User.create({ name: name.trim() });
    return res.status(201).json(newUser);
  } catch (err) {
    console.error("Create user error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// PUT /api/users/:id
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }
    const updated = await User.findByIdAndUpdate(
      id,
      { name: name.trim() },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json(updated);
  } catch (err) {
    console.error("Update user error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// DELETE /api/users/:id
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    // Optional: delete user's image file from disk if present
    const toDelete = await User.findById(id).select("imageName");
    if (!toDelete) {
      return res.status(404).json({ message: "User not found" });
    }
    if (toDelete.imageName) {
      const filePath = path.join(uploadsDir, toDelete.imageName);
      fs.stat(filePath, (err) => {
        if (!err) fs.unlink(filePath, () => {});
      });
    }

    await User.findByIdAndDelete(id);
    return res.status(200).json({ message: "User deleted" });
  } catch (err) {
    console.error("Delete user error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// POST /api/users/:id/avatar  (multer: upload.single("image"))
export const uploadUserAvatar = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }
    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }
    const imagePath = `/uploads/${req.file.filename}`;
    const publicBase = process.env.PUBLIC_BASE_URL; // optional override
    const imageUrl = publicBase
      ? new URL(imagePath, publicBase).toString()
      : `${req.protocol}://${req.get("host")}${imagePath}`;

    const updated = await User.findByIdAndUpdate(
      id,
      { imageUrl, imageName: req.file.filename },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "User not found" });
    const out = updated.toObject();
    out.imagePath = imagePath;
    return res.json(out);
  } catch (err) {
    console.error("Upload avatar error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
