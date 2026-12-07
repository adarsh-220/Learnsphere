import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiGlobe,
  FiCode,
  FiServer,
  FiDatabase,
  FiBookOpen,
} from "react-icons/fi";

// Six gradients. Each course gets one based on its title,
// so a course always keeps the same color.
const gradients = [
  "linear-gradient(135deg, #6366f1, #8b5cf6)",
  "linear-gradient(135deg, #ec4899, #f97316)",
  "linear-gradient(135deg, #0ea5e9, #6366f1)",
  "linear-gradient(135deg, #10b981, #0ea5e9)",
  "linear-gradient(135deg, #f59e0b, #ef4444)",
  "linear-gradient(135deg, #8b5cf6, #ec4899)",
];

const pickGradient = (text) => {
  let sum = 0;
  for (const ch of text) sum += ch.charCodeAt(0);
  return gradients[sum % gradients.length];
};

const iconFor = (category) => {
  const c = (category || "").toLowerCase();
  if (c.includes("web")) return <FiGlobe />;
  if (c.includes("program")) return <FiCode />;
  if (c.includes("backend")) return <FiServer />;
  if (c.includes("data")) return <FiDatabase />;
  return <FiBookOpen />;
};

function CourseCard({ course, index = 0 }) {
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
        <div className="card-footer">by {course.instructor?.name}</div>
        <Link to={`/courses/${course._id}`}>View course</Link>
      </div>
    </motion.div>
  );
}

export default CourseCard;