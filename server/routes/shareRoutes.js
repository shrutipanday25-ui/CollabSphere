
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createShareLink,
  getPublicProject
} = require("../controllers/shareController");

router.post("/:projectId", authMiddleware, createShareLink);
router.get("/public/:shareId", getPublicProject);

module.exports = router;
