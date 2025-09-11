import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import checkGetApi from "../controllers/middleware.js";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  uploadUserAvatar, // controller me bana hua
} from "../controllers/userController.js";

const router = express.Router();

// ESM dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ uploads = src/uploads  (routes se ek level upar)
const uploadsDir = path.resolve(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Multer storage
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
  fileFilter: (req, file, cb) =>
    file.mimetype?.startsWith("image/")
      ? cb(null, true)
      : cb(new Error("Only image files are allowed")),
});

router.use(checkGetApi);
// Routes
router.get("/", getUsers);
router.post("/", createUser);

router.put("/:id", updateUser);

router.delete("/:id", deleteUser);

// ✅ Per-user avatar upload (field name: "image")
router.post("/:id/avatar", upload.single("image"), uploadUserAvatar);

export default router;
