
const crypto = require("crypto");
const mongoose = require("mongoose");

const Certificate = require("../models/Certificate");
const Course = require("../models/Course");
const Progress = require("../models/Progress");
const User = require("../models/User");

// Issue a certificate after verifying course completion
const issueCertificate = async (req, res) => {
  try {
    const { courseId } = req.params;
    const studentId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const course = await Course.findById(courseId);

    if (!course || !course.published) {
      return res.status(404).json({
        success: false,
        message: "Published course not found",
      });
    }

    const user = await User.findById(studentId).select("name");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Student account not found",
      });
    }

    const progress = await Progress.findOne({
      student: studentId,
      course: courseId,
    });

    const totalLessons = course.lessons.length;

    if (totalLessons === 0) {
      return res.status(400).json({
        success: false,
        message: "This course has no lessons",
      });
    }

    const completedIds = new Set(
      (progress?.completedLessonIds || []).map(String)
    );

    const allLessonsCompleted = course.lessons.every(
      (lesson) => completedIds.has(String(lesson._id))
    );

    if (!allLessonsCompleted) {
      return res.status(403).json({
        success: false,
        message: "Complete every course lesson before requesting a certificate",
        completedLessons: course.lessons.filter(
          (lesson) => completedIds.has(String(lesson._id))
        ).length,
        totalLessons,
      });
    }

    // Return an existing certificate instead of issuing duplicates.
    const existingCertificate = await Certificate.findOne({
      student: studentId,
      course: courseId,
    });

    if (existingCertificate) {
      return res.json({
        success: true,
        message: "Certificate already issued",
        certificate: existingCertificate,
      });
    }

    const certificateId =
      "EDUVN-" + crypto.randomUUID().toUpperCase();

    try {
      const certificate = await Certificate.create({
        certificateId,
        student: studentId,
        course: courseId,
        studentName: user.name,
        courseTitle: course.title,
      });

      return res.status(201).json({
        success: true,
        message: "Course completion certificate issued successfully",
        certificate,
      });
    } catch (error) {
      // Handle simultaneous duplicate issuance requests.
      if (error.code === 11000) {
        const certificate = await Certificate.findOne({
          student: studentId,
          course: courseId,
        });

        if (certificate) {
          return res.json({
            success: true,
            message: "Certificate already issued",
            certificate,
          });
        }
      }

      throw error;
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to issue certificate",
      error: error.message,
    });
  }
};

// Get certificates belonging to the logged-in student
const getMyCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({
      student: req.user.id,
    }).sort({ issuedAt: -1 });

    return res.json({
      success: true,
      count: certificates.length,
      certificates,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch certificates",
      error: error.message,
    });
  }
};

// Public certificate verification
const verifyCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;

    const certificate = await Certificate.findOne({
      certificateId: certificateId.toUpperCase(),
    }).select(
      "certificateId studentName courseTitle issuedAt"
    );

    if (!certificate) {
      return res.status(404).json({
        success: false,
        valid: false,
        message: "Certificate not found or invalid",
      });
    }

    return res.json({
      success: true,
      valid: true,
      message: "This is a valid EduVN certificate",
      certificate,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      valid: false,
      message: "Certificate verification failed",
    });
  }
};

module.exports = {
  issueCertificate,
  getMyCertificates,
  verifyCertificate,
};
