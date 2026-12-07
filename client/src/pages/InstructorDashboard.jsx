import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const emptyForm = { title: "", description: "", category: "" };

function InstructorDashboard() {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null); // null means "creating"
  const [error, setError] = useState("");

  // Load all courses, then keep only the ones this instructor created
  const loadCourses = async () => {
    try {
      const res = await API.get("/courses");
      setCourses(res.data.filter((c) => c.instructor?._id === user.id));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // One form handles both creating and editing
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const data = {
      title: form.title,
      description: form.description,
      category: form.category || "General",
    };

    try {
      if (editingId) {
        await API.put(`/courses/${editingId}`, data);
      } else {
        await API.post("/courses", data);
      }
      setForm(emptyForm);
      setEditingId(null);
      loadCourses();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const startEdit = (course) => {
    setEditingId(course._id);
    setForm({
      title: course.title,
      description: course.description,
      category: course.category,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteCourse = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    try {
      await API.delete(`/courses/${id}`);
      loadCourses();
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete course");
    }
  };

  return (
    <div>
      <h2>Instructor Dashboard</h2>

      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          padding: "16px",
          borderRadius: "8px",
          marginBottom: "24px",
        }}
      >
        <h3 style={{ marginTop: 0 }}>
          {editingId ? "Edit course" : "Create a new course"}
        </h3>
        <input
          name="title"
          placeholder="Course title"
          value={form.title}
          onChange={handleChange}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />
        <textarea
          name="description"
          placeholder="Course description"
          value={form.description}
          onChange={handleChange}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />
        <input
          name="category"
          placeholder="Category (e.g. Web Development)"
          value={form.category}
          onChange={handleChange}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit">
          {editingId ? "Save changes" : "Create course"}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={cancelEdit}
            style={{ marginLeft: "10px" }}
          >
            Cancel
          </button>
        )}
      </form>

      <h3>My courses ({courses.length})</h3>
      {courses.length === 0 && <p>You have not created any courses yet.</p>}

      {courses.map((course) => (
        <div
          key={course._id}
          style={{
            background: "#fff",
            padding: "14px",
            marginBottom: "10px",
            borderRadius: "8px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
          }}
        >
          <strong>{course.title}</strong>
          <p style={{ margin: "6px 0", color: "#555" }}>
            {course.description}
          </p>
          <p style={{ margin: "0 0 10px", fontSize: "14px" }}>
            {course.category}
          </p>
          <Link to={`/courses/${course._id}`} style={{ marginRight: "12px" }}>
            Manage lessons
          </Link>
          <button onClick={() => startEdit(course)}>Edit</button>
          <button
            onClick={() => deleteCourse(course._id)}
            style={{ marginLeft: "8px" }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default InstructorDashboard;