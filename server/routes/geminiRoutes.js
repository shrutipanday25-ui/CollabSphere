
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  explainCode,
  generateDocs,
  generateReadme
} = require("../controllers/geminiController");

router.post("/explain", authMiddleware, explainCode);
router.post("/docs", authMiddleware, generateDocs);
router.post("/readme", authMiddleware, generateReadme);

module.exports = router;
