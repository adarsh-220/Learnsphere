import express from "express";
import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";
import { protect, instructorOnly } from "../middleware/auth.js";

const router = express.Router();

// GET all lessons of a course, in order
// GET /api/courses/:courseId/lessons
router.get("/courses/:courseId/lessons", async (req, res) => {
  try {
    const lessons = await Lesson.find({ course: req.params.courseId }).sort({
      order: 1,
    });
    res.json(lessons);
  } catch (err) {
    res.status(400).json({ message: "Invalid course id" });
  }
});

// ADD a lesson to a course (only the instructor who owns the course)
// POST /api/courses/:courseId/lessons
router.post(
  "/courses/:courseId/lessons",
  protect,
  instructorOnly,
  async (req, res) => {
    try {
      const course = await Course.findById(req.params.courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      if (course.instructor.toString() !== req.user.id) {
        return res
          .status(403)
          .json({ message: "You can only add lessons to your own courses" });
      }

      const { title, content, videoUrl } = req.body;
      if (!title) {
        return res.status(400).json({ message: "Lesson title is required" });
      }

      // The new lesson goes at the end
      const count = await Lesson.countDocuments({ course: course._id });

      const lesson = await Lesson.create({
        course: course._id,
        title,
        content,
        videoUrl,
        order: count + 1,
      });

      res.status(201).json(lesson);
    } catch (err) {
      res.status(400).json({ message: "Invalid course id" });
    }
  }
);

// DELETE a lesson (only the instructor who owns the course)
// DELETE /api/lessons/:id
router.delete("/lessons/:id", protect, instructorOnly, async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    const course = await Course.findById(lesson.course);
    if (!course || course.instructor.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can only delete your own lessons" });
    }

    await lesson.deleteOne();
    res.json({ message: "Lesson deleted" });
  } catch (err) {
    res.status(400).json({ message: "Invalid lesson id" });
  }
});

export default router;