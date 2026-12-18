
const UploadedFile = require("../models/UploadedFile");
const Project = require("../models/Project");
const Activity = require("../models/Activity");

const uploadFile = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!req.file) {
      return res.status(400).json({
        message: "Please select a file."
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

    const file = await UploadedFile.create({
      project: projectId,
      uploadedBy: req.user.id,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      fileUrl: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      fileSize: req.file.size
    });

    await Activity.create({
      project: projectId,
      user: req.user.id,
      action: "file_uploaded",
      description: `Uploaded file: ${req.file.originalname}`
    });

    res.status(201).json({
      message: "File uploaded successfully.",
      file
    });
  } catch (error) {
    res.status(500).json({
      message: "Error uploading file.",
      error: error.message
    });
  }
};

const getProjectFiles = async (req, res) => {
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

    const files = await UploadedFile.find({
      project: req.params.projectId
    })
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Files fetched successfully.",
      files
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching files.",
      error: error.message
    });
  }
};

module.exports = {
  uploadFile,
  getProjectFiles
};
