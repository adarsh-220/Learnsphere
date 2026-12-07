import express from "express";
import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";
import Enrollment from "../models/Enrollment.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// GET my enrolled courses, with progress numbers
// GET /api/enroll/my
router.get("/my", protect, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id })
      .populate({
        path: "course",
        populate: { path: "instructor", select: "name" },
      })
      .sort({ createdAt: -1 });

    // Attach the total lesson count of each course
    const result = await Promise.all(
      enrollments
        .filter((e) => e.course) // skip if the course was deleted
        .map(async (e) => {
          const totalLessons = await Lesson.countDocuments({
            course: e.course._id,
          });
          return {
            _id: e._id,
            course: e.course,
            completedCount: e.completedLessons.length,
            totalLessons,
          };
        })
    );

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// CHECK if I am enrolled in a course (returns my completed lessons)
// GET /api/enroll/status/:courseId
router.get("/status/:courseId", protect, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: req.params.courseId,
    });

    if (!enrollment) {
      return res.json({ enrolled: false, completedLessons: [] });
    }
    res.json({
      enrolled: true,
      completedLessons: enrollment.completedLessons,
    });
  } catch (err) {
    res.status(400).json({ message: "Invalid course id" });
  }
});

// ENROLL in a course (students only)
// POST /api/enroll/:courseId
router.post("/:courseId", protect, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res
        .status(403)
        .json({ message: "Only students can enroll in courses" });
    }

    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const existing = await Enrollment.findOne({
      student: req.user.id,
      course: course._id,
    });
    if (existing) {
      return res.status(400).json({ message: "Already enrolled" });
    }

    const enrollment = await Enrollment.create({
      student: req.user.id,
      course: course._id,
    });

    res.status(201).json(enrollment);
  } catch (err) {
    res.status(400).json({ message: "Invalid course id" });
  }
});

// MARK a lesson as completed
// PUT /api/enroll/:courseId/complete/:lessonId
router.put("/:courseId/complete/:lessonId", protect, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: req.params.courseId,
    });
    if (!enrollment) {
      return res.status(404).json({ message: "You are not enrolled" });
    }

    // Make sure the lesson really belongs to this course
    const lesson = await Lesson.findOne({
      _id: req.params.lessonId,
      course: req.params.courseId,
    });
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    // $addToSet adds the id only if it is not already in the list
    await Enrollment.updateOne(
      { _id: enrollment._id },
      { $addToSet: { completedLessons: lesson._id } }
    );

    const updated = await Enrollment.findById(enrollment._id);
    res.json({ completedLessons: updated.completedLessons });
  } catch (err) {
    res.status(400).json({ message: "Invalid id" });
  }
});

export default router;