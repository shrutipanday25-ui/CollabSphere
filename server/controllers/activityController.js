const Activity = require("../models/Activity");
const Project = require("../models/Project");

const getRecentActivities = async (req, res) => {
  try {
    const projects = await Project.find({
      "members.user": req.user.id
    }).select("_id");

    const projectIds = projects.map((project) => project._id);

    const activities = await Activity.find({
      project: { $in: projectIds }
    })
      .populate("user", "name")
      .populate("project", "name")
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      message: "Recent activities fetched successfully.",
      activities
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching recent activities.",
      error: error.message
    });
  }
};

module.exports = { getRecentActivities };