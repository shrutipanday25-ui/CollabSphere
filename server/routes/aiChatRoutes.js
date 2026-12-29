
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getProjectAIChat,
  generateProjectAIResponse
} = require("../controllers/aiChatController");

router.get("/:projectId", authMiddleware, getProjectAIChat);

router.post("/:projectId", authMiddleware, generateProjectAIResponse);

module.exports = router;
