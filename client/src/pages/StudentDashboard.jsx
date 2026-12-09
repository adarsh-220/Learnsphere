import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios.js";

function StudentDashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await API.get("/enroll/my");
        setItems(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <h2>My Courses</h2>

      {loading && <p>Loading...</p>}
      {!loading && items.length === 0 && (
        <p>
          You have not enrolled in any course yet.{" "}
          <Link to="/courses">Browse courses</Link>
        </p>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
          gap: "16px",
        }}
      >
        {items.map((item) => {
          const percent =
            item.totalLessons === 0
              ? 0
              : Math.round((item.completedCount / item.totalLessons) * 100);

          return (
            <div
              key={item._id}
              style={{
                background: "#fff",
                padding: "16px",
                borderRadius: "8px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
              }}
            >
              <h3 style={{ margin: "0 0 8px" }}>{item.course.title}</h3>
              <p style={{ margin: "0 0 8px", fontSize: "14px" }}>
                {item.completedCount} of {item.totalLessons} lessons done (
                {percent}%)
              </p>
              <div
                style={{
                  background: "#ddd",
                  borderRadius: "6px",
                  height: "10px",
                  marginBottom: "12px",
                }}
              >
                <div
                  style={{
                    width: `${percent}%`,
                    background: "#2e9e5b",
                    height: "100%",
                    borderRadius: "6px",
                  }}
                />
              </div>
              <Link to={`/courses/${item.course._id}`}>Continue learning</Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default StudentDashboard;    