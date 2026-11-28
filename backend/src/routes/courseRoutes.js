
const express = require("express");
const router = express.Router();

const {
  getCourses,
  getAdminCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Public course browsing
router.get("/", getCourses);

// Admin routes MUST come before /:id
router.get("/admin/all", protect, adminOnly, getAdminCourses);
router.post("/", protect, adminOnly, createCourse);
router.put("/:id", protect, adminOnly, updateCourse);
router.delete("/:id", protect, adminOnly, deleteCourse);

// Public individual course lookup
router.get("/:id", getCourseById);

module.exports = router;
