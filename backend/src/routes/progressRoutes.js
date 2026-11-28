
const express = require("express");
const router = express.Router();

const {
  getCourseProgress,
  completeLesson,
  updateLastLesson,
  resetCourseProgress,
  resetLessonProgress,
} = require("../controllers/progressController");

const { protect } = require("../middleware/authMiddleware");

// All progress routes require authentication
router.use(protect);

// Get course progress
router.get("/:courseId", getCourseProgress);

// Mark a lesson as completed
router.post(
  "/:courseId/lessons/:lessonId/complete",
  completeLesson
);

// Save last viewed lesson
router.put(
  "/:courseId/lessons/:lessonId/last-viewed",
  updateLastLesson
);

// Reset all progress in one course
router.delete(
  "/:courseId/reset",
  resetCourseProgress
);

// Reset only one lesson
router.delete(
  "/:courseId/lessons/:lessonId/reset",
  resetLessonProgress
);

module.exports = router;
