import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import {
  createPost,
  getPosts,
  getPostById,
  getPostImage,
} from "../controllers/postController.js";

const router = express.Router();

// File upload config: keep file in memory → save to Mongo as Buffer
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "../uploads");

// Disk storage (write to BE/uploads)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname || "");
    cb(null, unique + ext);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype?.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

// List posts (without heavy image bytes)
router.get("/", getPosts);

// Create post (field name must be "image")
router.post("/", upload.single("image"), createPost);
router.get("/:id", getPostById);
router.get("/:id/image", getPostImage);

// Serve image bytes

export default router;
