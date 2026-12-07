import { useState, useEffect } from "react";
import API from "../api/axios.js";
import CourseCard from "../components/CourseCard.jsx";

function Courses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Runs when the page opens, and again whenever "search" changes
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
    <div style={{ maxWidth: "900px", margin: "20px auto", padding: "0 16px" }}>
      <h2>All Courses</h2>

      <input
        placeholder="Search courses..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "100%", marginBottom: "16px", padding: "8px" }}
      />

      {loading && <p>Loading...</p>}
      {!loading && courses.length === 0 && <p>No courses found.</p>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
          gap: "16px",
        }}
      >
        {courses.map((course) => (
          <CourseCard key={course._id} course={course} />
        ))}
      </div>
    </div>
  );
}

export default Courses;