
const mongoose = require("mongoose");

const Progress = require("../models/Progress");
const Course = require("../models/Course");

// Get progress for one course
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        message: "Invalid course ID",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    let progress = await Progress.findOne({
      student: req.user.id,
      course: courseId,
    });

    if (!progress) {
      progress = await Progress.create({
        student: req.user.id,
        course: courseId,
      });
    }

    const totalLessons = course.lessons.length;
    const completedLessons = progress.completedLessonIds.length;

    const completionPercentage =
      totalLessons === 0
        ? 0
        : Math.round((completedLessons / totalLessons) * 100);

    res.json({
      courseId,
      totalLessons,
      completedLessons,
      completionPercentage,
      completedLessonIds: progress.completedLessonIds,
      lastLessonId: progress.lastLessonId,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch course progress",
      error: error.message,
    });
  }
};

// Mark a lesson as completed
const completeLesson = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(lessonId)
    ) {
      return res.status(400).json({
        message: "Invalid course or lesson ID",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    const lessonExists = course.lessons.some(
      (lesson) => lesson._id.toString() === lessonId
    );

    if (!lessonExists) {
      return res.status(404).json({
        message: "Lesson not found in this course",
      });
    }

    const progress = await Progress.findOneAndUpdate(
      {
        student: req.user.id,
        course: courseId,
      },
      {
        $addToSet: {
          completedLessonIds: lessonId,
        },
        $set: {
          lastLessonId: lessonId,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    const totalLessons = course.lessons.length;
    const completedLessons = progress.completedLessonIds.length;

    res.json({
      message: "Lesson marked as completed",
      completedLessons,
      totalLessons,
      completionPercentage:
        totalLessons === 0
          ? 0
          : Math.round((completedLessons / totalLessons) * 100),
      completedLessonIds: progress.completedLessonIds,
      lastLessonId: progress.lastLessonId,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to complete lesson",
      error: error.message,
    });
  }
};

// Save the last lesson viewed
const updateLastLesson = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(lessonId)
    ) {
      return res.status(400).json({
        message: "Invalid course or lesson ID",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    const lessonExists = course.lessons.some(
      (lesson) => lesson._id.toString() === lessonId
    );

    if (!lessonExists) {
      return res.status(404).json({
        message: "Lesson not found in this course",
      });
    }

    const progress = await Progress.findOneAndUpdate(
      {
        student: req.user.id,
        course: courseId,
      },
      {
        $set: {
          lastLessonId: lessonId,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.json({
      message: "Last lesson updated",
      lastLessonId: progress.lastLessonId,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update last lesson",
      error: error.message,
    });
  }
};

// Reset progress for the logged-in student in one course
const resetCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    await Progress.findOneAndDelete({
      student: req.user.id,
      course: courseId,
    });

    res.json({
      success: true,
      message: "Course progress reset successfully",
      courseId,
      completedLessons: 0,
      totalLessons: course.lessons.length,
      completionPercentage: 0,
      completedLessonIds: [],
      lastLessonId: null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to reset course progress",
      error: error.message,
    });
  }
};

module.exports = {
  getCourseProgress,
  completeLesson,
  updateLastLesson,
  resetCourseProgress,
};

// Reset completion status of one lesson
const resetLessonProgress = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(lessonId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid course or lesson ID",
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const lessonExists = course.lessons.some(
      (lesson) => String(lesson._id) === String(lessonId)
    );

    if (!lessonExists) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found in this course",
      });
    }

    // Remove only this lesson from the completed list.
    // The saved lastLessonId is intentionally preserved.
    const progress = await Progress.findOneAndUpdate(
      {
        student: req.user.id,
        course: courseId,
      },
      {
        $pull: {
          completedLessonIds: lessonId,
        },
      },
      { new: true }
    );

    const completedLessonIds =
      progress?.completedLessonIds || [];

    const completedLessons = completedLessonIds.length;
    const totalLessons = course.lessons.length;

    const completionPercentage =
      totalLessons === 0
        ? 0
        : Math.round((completedLessons / totalLessons) * 100);

    return res.json({
      success: true,
      message: "Lesson progress reset successfully",
      courseId,
      lessonId,
      completedLessons,
      totalLessons,
      completionPercentage,
      completedLessonIds,
      lastLessonId: progress?.lastLessonId || null,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to reset lesson progress",
      error: error.message,
    });
  }
};

module.exports = {
  getCourseProgress,
  completeLesson,
  updateLastLesson,
  resetCourseProgress,
  resetLessonProgress,
};