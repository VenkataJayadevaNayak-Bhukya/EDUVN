
const Roadmap = require("../models/Roadmap");

const {
  generateRoadmap,
  renewRoadmap
} = require("../services/roadmapService");

// POST /api/roadmaps/generate
async function createRoadmap(req, res) {
  try {
    const { track } = req.body;

    if (typeof track !== "string" || !track.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid learning track."
      });
    }

    const result = await generateRoadmap(
      req.user.id,
      track.trim()
    );

    return res.status(
      result.alreadyExists ? 200 : 201
    ).json({
      success: true,
      alreadyExists: result.alreadyExists,
      message: result.alreadyExists
        ? "An active roadmap already exists for this track."
        : "Your learning roadmap has been generated.",
      roadmap: result.roadmap
    });
  } catch (error) {
    console.error("Create roadmap error:", error);

    const clientErrors = [
      "Create your learning profile first.",
      "This track is not selected in your learning profile.",
      "This curriculum version currently supports Software Development only."
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to generate your roadmap."
    });
  }
}

// POST /api/roadmaps/renew
async function renewMyRoadmap(req, res) {
  try {
    const { track } = req.body;

    if (typeof track !== "string" || !track.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid learning track."
      });
    }

    const result = await renewRoadmap(
      req.user.id,
      track.trim()
    );

    return res.status(201).json({
      success: true,
      message: "New roadmap generated. Previous roadmap archived.",
      roadmap: result.roadmap
    });
  } catch (error) {
    console.error("Renew roadmap error:", error);

    const clientErrors = [
      "Create your learning profile first.",
      "This track is not selected in your learning profile.",
      "This curriculum version currently supports Software Development only."
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to renew your roadmap."
    });
  }
}

// GET /api/roadmaps
async function getMyRoadmaps(req, res) {
  try {
    const roadmaps = await Roadmap.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: roadmaps.length,
      roadmaps
    });
  } catch (error) {
    console.error("Get roadmaps error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your roadmaps."
    });
  }
}

// GET /api/roadmaps/:id
async function getRoadmapById(req, res) {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid roadmap ID."
      });
    }

    const roadmap = await Roadmap.findOne({
      _id: id,
      user: req.user.id
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Roadmap not found."
      });
    }

    return res.status(200).json({
      success: true,
      roadmap
    });
  } catch (error) {
    console.error("Get roadmap error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve roadmap."
    });
  }
}

// PATCH /api/roadmaps/:id/tasks/:taskId/complete
async function completeRoadmapTask(req, res) {
  try {
    const { id, taskId } = req.params;

    if (
      !/^[0-9a-fA-F]{24}$/.test(id) ||
      !/^[0-9a-fA-F]{24}$/.test(taskId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid roadmap or task ID."
      });
    }

    const roadmap = await Roadmap.findOne({
      _id: id,
      user: req.user.id
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Roadmap not found."
      });
    }

    if (roadmap.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Only active roadmaps can be updated."
      });
    }

    const task = roadmap.tasks.id(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    if (task.status === "completed") {
      return res.status(200).json({
        success: true,
        message: "This task is already completed.",
        roadmap
      });
    }

    const incompletePrerequisites = task.prerequisites.filter(
      (prerequisite) =>
        !roadmap.tasks.some(
          (otherTask) =>
            otherTask.topic === prerequisite &&
            otherTask.status === "completed"
        )
    );

    if (incompletePrerequisites.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Complete the prerequisite topics first.",
        incompletePrerequisites
      });
    }

    task.status = "completed";
    task.completedAt = new Date();

    const totalTasks = roadmap.tasks.length;
    const completedTasks = roadmap.tasks.filter(
      (item) => item.status === "completed"
    ).length;

    roadmap.progressPercentage = totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

    if (totalTasks > 0 && completedTasks === totalTasks) {
      roadmap.status = "completed";
    }

    await roadmap.save();

    return res.status(200).json({
      success: true,
      message: "Learning task completed successfully.",
      roadmap
    });
  } catch (error) {
    console.error("Complete roadmap task error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to complete this learning task."
    });
  }
}

module.exports = {
  createRoadmap,
  renewMyRoadmap,
  getMyRoadmaps,
  getRoadmapById,
  completeRoadmapTask
};
