import { Link } from "react-router-dom";

function CourseCard({ course }) {
  return (
    <div
      style={{
        background: "#fff",
        padding: "16px",
        borderRadius: "8px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
      }}
    >
      <h3 style={{ margin: "0 0 8px" }}>{course.title}</h3>
      <p style={{ margin: "0 0 8px", color: "#555" }}>{course.description}</p>
      <p style={{ margin: "0 0 12px", fontSize: "14px" }}>
        {course.category} | by {course.instructor?.name}
      </p>
      <Link to={`/courses/${course._id}`}>View course</Link>
    </div>
  );
}

export default CourseCard;