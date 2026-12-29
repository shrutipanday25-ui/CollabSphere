
const Project = require("../models/Project");
const User = require("../models/User");

// CREATE PROJECT
const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !description) {
      return res.status(400).json({
        message: "Project name and description are required."
      });
    }

    const project = await Project.create({
      name: name.trim(),
      description: description.trim(),
      owner: req.user.id,
      members: [
        {
          user: req.user.id,
          role: "owner"
        }
      ]
    });

    const populatedProject = await Project.findById(project._id)
      .populate("owner", "name email")
      .populate("members.user", "name email");

    return res.status(201).json({
      message: "Project created successfully.",
      project: populatedProject
    });

  } catch (error) {
    console.error("Create project error:", error);

    return res.status(500).json({
      message: "Error creating project.",
      error: error.message
    });
  }
};


// GET MY PROJECTS
const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      "members.user": req.user.id
    })
      .populate("owner", "name email")
      .populate("members.user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Projects fetched successfully.",
      projects: projects,
      count: projects.length
    });

  } catch (error) {
    console.error("Get projects error:", error);

    return res.status(500).json({
      message: "Error fetching projects.",
      error: error.message
    });
  }
};


// ADD PROJECT MEMBER
const addProjectMember = async (req, res) => {
  try {
    const { email } = req.body;
    const { projectId } = req.params;

    if (!email || !email.trim()) {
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
      (member) =>
        member.user.toString() === user._id.toString()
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

    const updatedProject = await Project.findById(projectId)
      .populate("owner", "name email")
      .populate("members.user", "name email");

    return res.status(200).json({
      message: "Member added successfully.",
      project: updatedProject
    });

  } catch (error) {
    console.error("Add member error:", error);

    return res.status(500).json({
      message: "Error adding project member.",
      error: error.message
    });
  }
};


// DELETE PROJECT
const deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the project owner can delete this project."
      });
    }

    await Project.findByIdAndDelete(projectId);

    return res.status(200).json({
      message: "Project deleted successfully."
    });

  } catch (error) {
    console.error("Delete project error:", error);

    return res.status(500).json({
      message: "Error deleting project.",
      error: error.message
    });
  }
};


module.exports = {
  createProject,
  getMyProjects,
  addProjectMember,
  deleteProject
};
