
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createNote,
  getProjectNotes,
  updateNote,
  deleteNote
} = require("../controllers/noteController");

router.post("/:projectId", authMiddleware, createNote);
router.get("/:projectId", authMiddleware, getProjectNotes);
router.put("/note/:noteId", authMiddleware, updateNote);
router.delete("/note/:noteId", authMiddleware, deleteNote);

module.exports = router;
