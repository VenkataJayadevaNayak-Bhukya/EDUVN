
const express = require("express");
const router = express.Router();

const {
  issueCertificate,
  getMyCertificates,
  verifyCertificate,
} = require("../controllers/certificateController");

const { protect } = require("../middleware/authMiddleware");

// Public certificate verification
router.get("/verify/:certificateId", verifyCertificate);

// All remaining certificate routes require login
router.use(protect);

// Get certificates belonging to the logged-in student
router.get("/my", getMyCertificates);

// Issue a certificate after course completion
router.post("/issue/:courseId", issueCertificate);

module.exports = router;
