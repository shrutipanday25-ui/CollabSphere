const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getRecentActivities } = require("../controllers/activityController");

router.get("/", authMiddleware, getRecentActivities);

module.exports = router;