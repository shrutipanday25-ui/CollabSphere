
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  uploadFile,
  getProjectFiles
} = require("../controllers/fileController");

router.post("/:projectId", authMiddleware, upload.single("file"), uploadFile);
router.get("/:projectId", authMiddleware, getProjectFiles);

module.exports = router;
