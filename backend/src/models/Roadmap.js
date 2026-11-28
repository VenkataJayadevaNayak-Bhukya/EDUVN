
const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    url: {
      type: String,
      trim: true,
      maxlength: 2000
    },

    sourceName: {
      type: String,
      trim: true,
      maxlength: 150
    },

    sourceType: {
      type: String,
      enum: [
        "official",
        "documentation",
        "video",
        "article",
        "book",
        "practice",
        "other"
      ],
      default: "other"
    },

    verificationStatus: {
      type: String,
      enum: [
        "unverified",
        "pending",
        "verified",
        "outdated"
      ],
      default: "unverified"
    },

    verifiedAt: {
      type: Date,
      default: null
    }
  },
  { _id: true }
);

const taskSchema = new mongoose.Schema(
  {
    dayNumber: {
      type: Number,
      required: true,
      min: 1
    },

    scheduledDate: {
      type: Date,
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    description: {
      type: String,
      default: "",
      maxlength: 2000
    },

    topic: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    durationMinutes: {
      type: Number,
      required: true,
      min: 5,
      max: 720
    },

    activityType: {
      type: String,
      enum: [
        "learn",
        "practice",
        "revision",
        "assessment",
        "project"
      ],
      default: "learn"
    },

    status: {
      type: String,
      enum: [
        "pending",
        "in-progress",
        "completed",
        "skipped"
      ],
      default: "pending"
    },

    masteryScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0
    },

    prerequisites: {
      type: [String],
      default: []
    },

    resources: {
      type: [resourceSchema],
      default: []
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  { _id: true }
);

const roadmapSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    track: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    description: {
      type: String,
      default: "",
      maxlength: 2000
    },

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

    status: {
      type: String,
      enum: [
        "active",
        "paused",
        "completed",
        "archived"
      ],
      default: "active"
    },

    tasks: {
      type: [taskSchema],
      default: []
    },

    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    masteryThreshold: {
      type: Number,
      default: 85,
      min: 50,
      max: 100
    },

    adaptiveScheduling: {
      type: Boolean,
      default: true
    },

    lastAdaptedAt: {
      type: Date,
      default: null
    },

    templateVersion: {
      type: String,
      default: "1.0.0"
    }
  },
  {
    timestamps: true
  }
);

roadmapSchema.index({ user: 1, status: 1 });
roadmapSchema.index({ user: 1, track: 1 });

module.exports = mongoose.model("Roadmap", roadmapSchema);
