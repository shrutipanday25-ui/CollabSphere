
const crypto = require("crypto");
const Project = require("../models/Project");
const Note = require("../models/Note");
const UploadedFile = require("../models/UploadedFile");

const createShareLink = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project owner can create a share link."
      });
    }

    if (!project.shareId) {
      project.shareId = crypto.randomBytes(16).toString("hex");
    }

    project.isPublic = true;

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Share link created successfully.",
      shareId: project.shareId,
      shareUrl: `http://localhost:5173/shared/${project.shareId}`
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error creating share link.",
      error: error.message
    });
  }
};

const getPublicProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      shareId: req.params.shareId,
      isPublic: true
    })
      .populate("owner", "name")
      .populate("members.user", "name");

    if (!project) {
      return res.status(404).json({
        message: "Public project not found."
      });
    }

    const notes = await Note.find({
      project: project._id
    })
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    const files = await UploadedFile.find({
      project: project._id
    })
      .select("originalName fileUrl fileType fileSize createdAt uploadedBy")
      .populate("uploadedBy", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Public project fetched successfully.",
      project,
      notes,
      files
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching public project.",
      error: error.message
    });
  }
};

module.exports = {
  createShareLink,
  getPublicProject
};
