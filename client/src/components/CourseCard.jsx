import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiGlobe,
  FiCode,
  FiServer,
  FiDatabase,
  FiBookOpen,
} from "react-icons/fi";
import Stars from "./Stars.jsx";
import { pickGradient } from "../utils/gradient.js";

const iconFor = (category) => {
  const c = (category || "").toLowerCase();
  if (c.includes("web")) return <FiGlobe />;
  if (c.includes("program")) return <FiCode />;
  if (c.includes("backend")) return <FiServer />;
  if (c.includes("data")) return <FiDatabase />;
  return <FiBookOpen />;
};

function CourseCard({ course, rating, index = 0 }) {
  return (
    <motion.div
      className="course-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07 }}
    >
      <div
        className="course-thumb"
        style={{ background: pickGradient(course.title) }}
      >
        {iconFor(course.category)}
      </div>

      <div className="course-body">
        <span className="badge">{course.category}</span>
        <h3>{course.title}</h3>
        <p>{course.description}</p>

        <div className="card-rating">
          {rating ? (
            <>
              <Stars value={rating.average} size={14} />
              <span>
                {rating.average.toFixed(1)} ({rating.count})
              </span>
            </>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>

        <div className="card-footer">by {course.instructor?.name}</div>
        <Link to={`/courses/${course._id}`}>View course</Link>
      </div>
    </motion.div>
  );
}

export default CourseCard;