
const express = require("express");

const {
  createRoadmap,
  renewMyRoadmap,
  getMyRoadmaps,
  getRoadmapById,
  completeRoadmapTask
} = require("../controllers/roadmapController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/generate", createRoadmap);
router.post("/renew", renewMyRoadmap);

router.get("/", getMyRoadmaps);
router.get("/:id", getRoadmapById);

router.patch("/:id/tasks/:taskId/complete", completeRoadmapTask);

module.exports = router;
