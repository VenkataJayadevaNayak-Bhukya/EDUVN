
const express = require("express");

const {
  getLearningProfile,
  createLearningProfile,
  updateLearningProfile
} = require("../controllers/learningProfileController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All learning profile routes require authentication.
router.use(protect);

// Get the logged-in student's profile.
router.get("/", getLearningProfile);

// Create the logged-in student's profile.
router.post("/", createLearningProfile);

// Update the logged-in student's profile.
router.put("/", updateLearningProfile);

module.exports = router;
