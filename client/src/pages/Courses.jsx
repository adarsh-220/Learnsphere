import { useState, useEffect } from "react";
import { FiSearch } from "react-icons/fi";
import API from "../api/axios.js";
import CourseCard from "../components/CourseCard.jsx";

function Courses() {
  const [courses, setCourses] = useState([]);
  const [ratings, setRatings] = useState({}); // course id -> { average, count }
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Load the average ratings once
  useEffect(() => {
    const loadRatings = async () => {
      try {
        const res = await API.get("/reviews/summary");
        const map = {};
        res.data.forEach((r) => {
          map[r._id] = r;
        });
        setRatings(map);
      } catch (err) {
        console.error(err);
      }
    };
    loadRatings();
  }, []);

  // Load courses, again whenever the search text changes
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await API.get("/courses", { params: { search } });
        setCourses(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [search]);

  return (
    <div className="page">
      <h1 className="page-title">Explore courses</h1>
      <p className="page-subtitle">
        Pick a course, enroll and start learning today.
      </p>

      <div className="search-box">
        <FiSearch />
        <input
          placeholder="Search courses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && (
        <div className="course-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="skeleton-card">
              <div className="skeleton" style={{ height: "125px" }} />
              <div className="skeleton-body">
                <div className="skeleton skeleton-line" style={{ width: "30%" }} />
                <div className="skeleton skeleton-line" style={{ width: "80%" }} />
                <div className="skeleton skeleton-line" style={{ width: "95%" }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && courses.length === 0 && (
        <p className="empty-state">No courses found. Try a different word.</p>
      )}

      <div className="course-grid">
        {courses.map((course, i) => (
          <CourseCard
            key={course._id}
            course={course}
            rating={ratings[course._id]}
            index={i}
          />
        ))}
      </div>
    </div>
  );
}

export default Courses;