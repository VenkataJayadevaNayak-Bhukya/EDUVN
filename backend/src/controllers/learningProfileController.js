
const LearningProfile = require("../models/LearningProfile");

const allowedFields = [
  "dailyStudyMinutes",
  "startingLevel",
  "careerTracks",
  "roadmapMode",
  "learningGoals",
  "timezone"
];

// GET /api/learning-profile
async function getLearningProfile(req, res) {
  try {
    const profile = await LearningProfile.findOne({
      user: req.user.id
    });

    return res.status(200).json({
      success: true,
      exists: Boolean(profile),
      profile
    });
  } catch (error) {
    console.error("Get learning profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve learning profile."
    });
  }
}

// POST /api/learning-profile
async function createLearningProfile(req, res) {
  try {
    const existingProfile = await LearningProfile.findOne({
      user: req.user.id
    });

    if (existingProfile) {
      return res.status(409).json({
        success: false,
        message: "Your learning profile already exists."
      });
    }

    const profileData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        profileData[field] = req.body[field];
      }
    }

    const profile = await LearningProfile.create({
      ...profileData,
      user: req.user.id
    });

    return res.status(201).json({
      success: true,
      message: "Learning profile created successfully.",
      profile
    });
  } catch (error) {
    console.error("Create learning profile error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A learning profile already exists."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create learning profile."
    });
  }
}

// PUT /api/learning-profile
async function updateLearningProfile(req, res) {
  try {
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid field to update."
      });
    }

    const profile = await LearningProfile.findOneAndUpdate(
      { user: req.user.id },
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Learning profile not found. Create one first."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Learning profile updated successfully.",
      profile
    });
  } catch (error) {
    console.error("Update learning profile error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update learning profile."
    });
  }
}

module.exports = {
  getLearningProfile,
  createLearningProfile,
  updateLearningProfile
};
