
const Note = require("../models/Note");
const Project = require("../models/Project");
const Activity = require("../models/Activity");

const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const { projectId } = req.params;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required."
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    const isMember = project.members.some(
      (member) => member.user.toString() === req.user.id
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this project."
      });
    }

    const note = await Note.create({
      title,
      content,
      project: projectId,
      createdBy: req.user.id
    });

    await Activity.create({
      project: projectId,
      user: req.user.id,
      action: "note_created",
      description: `Created note: ${title}`
    });

    res.status(201).json({
      message: "Note created successfully.",
      note
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating note.",
      error: error.message
    });
  }
};

const getProjectNotes = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    const isMember = project.members.some(
      (member) => member.user.toString() === req.user.id
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this project."
      });
    }

    const notes = await Note.find({
      project: req.params.projectId
    })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Notes fetched successfully.",
      notes
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching notes.",
      error: error.message
    });
  }
};

const updateNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    const note = await Note.findById(req.params.noteId);

    if (!note) {
      return res.status(404).json({
        message: "Note not found."
      });
    }

    const project = await Project.findById(note.project);

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    const isMember = project.members.some(
      (member) => member.user.toString() === req.user.id
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this project."
      });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    await note.save();

    await Activity.create({
      project: note.project,
      user: req.user.id,
      action: "note_updated",
      description: `Updated note: ${note.title}`
    });

    res.status(200).json({
      message: "Note updated successfully.",
      note
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating note.",
      error: error.message
    });
  }
};

const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.noteId);

    if (!note) {
      return res.status(404).json({
        message: "Note not found."
      });
    }

    const project = await Project.findById(note.project);

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project owner can delete notes."
      });
    }

    await Note.findByIdAndDelete(req.params.noteId);

    res.status(200).json({
      message: "Note deleted successfully."
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting note.",
      error: error.message
    });
  }
};

module.exports = {
  createNote,
  getProjectNotes,
  updateNote,
  deleteNote
};
