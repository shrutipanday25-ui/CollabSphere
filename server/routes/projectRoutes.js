
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createProject,
  getMyProjects,
  addProjectMember,
  deleteProject
} = require("../controllers/projectController");

router.post("/", authMiddleware, createProject);
router.get("/", authMiddleware, getMyProjects);
router.post("/:projectId/members", authMiddleware, addProjectMember);

// Delete project
router.delete("/:projectId", authMiddleware, deleteProject);

module.exports = router;
