
const Project = require("../models/Project");
const User = require("../models/User");

const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !description) {
      return res.status(400).json({
        message: "Project name and description are required."
      });
    }

    const project = await Project.create({
      name,
      description,
      owner: req.user.id,
      members: [
        {
          user: req.user.id,
          role: "owner"
        }
      ]
    });

    res.status(201).json({
      message: "Project created successfully.",
      project
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating project.",
      error: error.message
    });
  }
};

const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      "members.user": req.user.id
    })
      .populate("owner", "name email")
      .populate("members.user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Projects fetched successfully.",
      projects
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching projects.",
      error: error.message
    });
  }
};

const addProjectMember = async (req, res) => {
  try {
    const { email } = req.body;
    const { projectId } = req.params;

    if (!email) {
      return res.status(400).json({
        message: "Member email is required."
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project owner can add members."
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found. Please check the email."
      });
    }

    const alreadyMember = project.members.some(
      (member) => member.user.toString() === user._id.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({
        message: "User is already a project member."
      });
    }

    project.members.push({
      user: user._id,
      role: "member"
    });

    await project.save();

    res.status(200).json({
      message: "Member added successfully.",
      project
    });
  } catch (error) {
    res.status(500).json({
      message: "Error adding project member.",
      error: error.message
    });
  }
};

module.exports = {
  createProject,
  getMyProjects,
  addProjectMember
};
