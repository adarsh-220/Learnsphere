import express from "express";
import Course from "../models/Course.js";
import { protect, instructorOnly } from "../middleware/auth.js";

const router = express.Router();

// GET all courses (anyone can see)
// Optional: /api/courses?search=react&category=Web
router.get("/", async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (search) {
      // escape special characters so odd input can't break the search
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: safe, $options: "i" }; // "i" = ignore capitals
    }
    if (category) {
      filter.category = category;
    }

    const courses = await Course.find(filter)
      .populate("instructor", "name") // replace the id with the instructor's name
      .sort({ createdAt: -1 });       // newest first

    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET one course (anyone can see)
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate(
      "instructor",
      "name"
    );
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.json(course);
  } catch (err) {
    res.status(400).json({ message: "Invalid course id" });
  }
});

// CREATE a course (instructors only)
router.post("/", protect, instructorOnly, async (req, res) => {
  try {
    const { title, description, category, thumbnail } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Title and description are required" });
    }

    const course = await Course.create({
      title,
      description,
      category,
      thumbnail,
      instructor: req.user.id, // taken from the token, not from the form
    });

    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// EDIT a course (only the instructor who created it)
router.put("/:id", protect, instructorOnly, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    if (course.instructor.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can only edit your own courses" });
    }

    const { title, description, category, thumbnail } = req.body;
    if (title) course.title = title;
    if (description) course.description = description;
    if (category) course.category = category;
    if (thumbnail !== undefined) course.thumbnail = thumbnail;

    await course.save();
    res.json(course);
  } catch (err) {
    res.status(400).json({ message: "Invalid course id" });
  }
});

// DELETE a course (only the instructor who created it)
router.delete("/:id", protect, instructorOnly, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    if (course.instructor.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You can only delete your own courses" });
    }

    await course.deleteOne();
    res.json({ message: "Course deleted" });
  } catch (err) {
    res.status(400).json({ message: "Invalid course id" });
  }
});

export default router;