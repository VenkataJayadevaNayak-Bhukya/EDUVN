
const mongoose = require("mongoose");

const learningProfileSchema = new mongoose.Schema(
  {
    // One learning profile belongs to one registered user.
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },

    // Daily available study time, in minutes.
    dailyStudyMinutes: {
      type: Number,
      default: 120,
      min: 15,
      max: 720
    },

    // Student's current learning level.
    startingLevel: {
      type: String,
      enum: [
        "absolute-beginner",
        "beginner",
        "intermediate",
        "advanced"
      ],
      default: "absolute-beginner"
    },

    // Multiple career and learning interests are supported.
    careerTracks: {
      type: [{
        type: String,
        trim: true,
        maxlength: 80
      }],
      default: [],
      validate: {
        validator: (tracks) =>
          tracks.length <= 10 &&
          new Set(tracks.map((track) => track.toLowerCase())).size === tracks.length,
        message: "Choose up to 10 unique career tracks."
      }
    },

    // Adaptive means the roadmap continues until mastery.
    roadmapMode: {
      type: String,
      enum: ["adaptive", "fixed"],
      default: "adaptive"
    },

    // User's learning objectives.
    learningGoals: {
      type: [{
        type: String,
        trim: true,
        maxlength: 200
      }],
      default: [],
      validate: {
        validator: (goals) => goals.length <= 20,
        message: "You can add up to 20 learning goals."
      }
    },

    // Used when generating daily study schedules.
    timezone: {
      type: String,
      default: "Asia/Kolkata",
      trim: true,
      maxlength: 60
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "LearningProfile",
  learningProfileSchema
);
