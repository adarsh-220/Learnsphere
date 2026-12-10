import express from "express";
import Review from "../models/Review.js";
import Enrollment from "../models/Enrollment.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Average rating and review count for every course (used on course cards)
// GET /api/reviews/summary
router.get("/reviews/summary", async (req, res) => {
  try {
    const summary = await Review.aggregate([
      {
        $group: {
          _id: "$course",
          average: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);
    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// All reviews of one course, plus the average
// GET /api/courses/:courseId/reviews
router.get("/courses/:courseId/reviews", async (req, res) => {
  try {
    const reviews = await Review.find({ course: req.params.courseId })
      .populate("student", "name")
      .sort({ createdAt: -1 });

    const count = reviews.length;
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    const average = count === 0 ? 0 : total / count;

    res.json({ reviews, average, count });
  } catch (err) {
    res.status(400).json({ message: "Invalid course id" });
  }
});

// Add or update my review (enrolled students only)
// POST /api/courses/:courseId/reviews
router.post("/courses/:courseId/reviews", protect, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can leave reviews" });
    }

    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be from 1 to 5" });
    }

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: req.params.courseId,
    });
    if (!enrollment) {
      return res
        .status(403)
        .json({ message: "Enroll in this course before reviewing it" });
    }

    // Creates the review, or updates it if this student already reviewed
    const review = await Review.findOneAndUpdate(
      { student: req.user.id, course: req.params.courseId },
      { rating, comment: req.body.comment || "" },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ message: "Could not save review" });
  }
});

export default router;