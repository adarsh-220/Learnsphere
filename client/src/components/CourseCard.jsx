import { Link } from "react-router-dom";

function CourseCard({ course }) {
  return (
    <div className="course-card">
      <span className="badge">{course.category}</span>
      <h3>{course.title}</h3>
      <p>{course.description}</p>
      <div className="card-footer">by {course.instructor?.name}</div>
      <Link to={`/courses/${course._id}`}>View course</Link>
    </div>
  );
}

export default CourseCard;