
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createProject,
  getMyProjects,
  addProjectMember
} = require("../controllers/projectController");

router.post("/", authMiddleware, createProject);
router.get("/", authMiddleware, getMyProjects);
router.post("/:projectId/members", authMiddleware, addProjectMember);

module.exports = router;
