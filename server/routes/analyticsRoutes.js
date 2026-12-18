
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getProjectAnalytics
} = require("../controllers/analyticsController");

router.get("/:projectId", authMiddleware, getProjectAnalytics);

module.exports = router;
