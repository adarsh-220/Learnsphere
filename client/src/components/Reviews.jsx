import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import API from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import Stars from "./Stars.jsx";

function Reviews({ courseId, canReview }) {
  const { user } = useAuth();

  const [data, setData] = useState({ reviews: [], average: 0, count: 0 });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const load = async () => {
    try {
      const res = await API.get(`/courses/${courseId}/reviews`);
      setData(res.data);

      // If I already reviewed this course, fill the form with my review
      const mine = res.data.reviews.find((r) => r.student?._id === user?.id);
      if (mine) {
        setRating(mine.rating);
        setComment(mine.comment);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, user]);

  const submit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a star rating");
      return;
    }
    try {
      await API.post(`/courses/${courseId}/reviews`, { rating, comment });
      toast.success("Thanks for your review!");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save review");
    }
  };

  return (
    <div>
      <h2 className="section-title">Reviews</h2>

      <div className="review-summary">
        <span className="review-score">
          {data.count === 0 ? "-" : data.average.toFixed(1)}
        </span>
        <div>
          <Stars value={data.average} size={22} />
          <div className="review-count">
            {data.count} {data.count === 1 ? "review" : "reviews"}
          </div>
        </div>
      </div>

      {canReview ? (
        <form onSubmit={submit} className="owner-form">
          <h3>Rate this course</h3>
          <Stars value={rating} onChange={setRating} size={28} />
          <textarea
            placeholder="Write a short review (optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            style={{ marginTop: "14px" }}
          />
          <button type="submit">Submit review</button>
        </form>
      ) : (
        <p className="empty-state" style={{ padding: "10px 0" }}>
          Enrolled students can leave a review.
        </p>
      )}

      {data.reviews.map((r) => (
        <div key={r._id} className="review-item">
          <div className="review-top">
            <span className="avatar">
              {(r.student?.name || "?").charAt(0).toUpperCase()}
            </span>
            <div>
              <strong>{r.student?.name}</strong>
              <div>
                <Stars value={r.rating} size={14} />
              </div>
            </div>
          </div>
          {r.comment && <p>{r.comment}</p>}
        </div>
      ))}
    </div>
  );
}

export default Reviews;