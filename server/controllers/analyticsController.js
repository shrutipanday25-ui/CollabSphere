
const Activity = require("../models/Activity");
const Project = require("../models/Project");

const getProjectAnalytics = async (req, res) => {
  try {
    const { projectId } = req.params;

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

    const analytics = await Activity.aggregate([
      {
        $match: {
          project: project._id,
          action: {
            $in: ["note_created", "file_uploaded"]
          }
        }
      },
      {
        $group: {
          _id: {
            user: "$user",
            action: "$action"
          },
          total: {
            $sum: 1
          }
        }
      },
      {
        $group: {
          _id: "$_id.user",
          notesCreated: {
            $sum: {
              $cond: [
                { $eq: ["$_id.action", "note_created"] },
                "$total",
                0
              ]
            }
          },
          filesUploaded: {
            $sum: {
              $cond: [
                { $eq: ["$_id.action", "file_uploaded"] },
                "$total",
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      {
        $unwind: "$user"
      },
      {
        $project: {
          _id: 0,
          userId: "$user._id",
          name: "$user.name",
          email: "$user.email",
          notesCreated: 1,
          filesUploaded: 1
        }
      }
    ]);

    res.status(200).json({
      message: "Project analytics fetched successfully.",
      analytics
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching project analytics.",
      error: error.message
    });
  }
};

module.exports = {
  getProjectAnalytics
};
