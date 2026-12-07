import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import API from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

function CourseDetails() {
  const { id } = useParams(); // the course id from the URL
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", content: "", videoUrl: "" });

  // Only the instructor who created this course can manage lessons
  const isOwner = user && course && course.instructor?._id === user.id;

  const loadData = async () => {
    try {
      const courseRes = await API.get(`/courses/${id}`);
      const lessonsRes = await API.get(`/courses/${id}/lessons`);
      setCourse(courseRes.data);
      setLessons(lessonsRes.data);
    } catch (err) {
      setError("Could not load this course");
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addLesson = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/courses/${id}/lessons`, form);
      setForm({ title: "", content: "", videoUrl: "" });
      loadData(); // refresh the list
    } catch (err) {
      alert(err.response?.data?.message || "Could not add lesson");
    }
  };

  const deleteLesson = async (lessonId) => {
    if (!window.confirm("Delete this lesson?")) return;
    try {
      await API.delete(`/lessons/${lessonId}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete lesson");
    }
  };

  if (error) return <p style={{ padding: "20px" }}>{error}</p>;
  if (!course) return <p style={{ padding: "20px" }}>Loading...</p>;

  return (
    <div style={{ maxWidth: "800px", margin: "20px auto", padding: "0 16px" }}>
      <h2>{course.title}</h2>
      <p>{course.description}</p>
      <p style={{ color: "#555" }}>
        {course.category} | by {course.instructor?.name}
      </p>

      <h3>Lessons ({lessons.length})</h3>
      {lessons.length === 0 && <p>No lessons yet.</p>}

      {lessons.map((lesson) => (
        <div
          key={lesson._id}
          style={{
            background: "#fff",
            padding: "12px",
            marginBottom: "10px",
            borderRadius: "8px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
          }}
        >
          <strong>
            {lesson.order}. {lesson.title}
          </strong>
          {lesson.content && <p>{lesson.content}</p>}
          {lesson.videoUrl && (
            <a href={lesson.videoUrl} target="_blank" rel="noreferrer">
              Watch video
            </a>
          )}
          {isOwner && (
            <div>
              <button onClick={() => deleteLesson(lesson._id)}>Delete</button>
            </div>
          )}
        </div>
      ))}

      {isOwner && (
        <form onSubmit={addLesson} style={{ marginTop: "20px" }}>
          <h3>Add a lesson</h3>
          <input
            name="title"
            placeholder="Lesson title"
            value={form.title}
            onChange={handleChange}
            style={{ display: "block", width: "100%", marginBottom: "10px" }}
          />
          <textarea
            name="content"
            placeholder="Lesson content"
            value={form.content}
            onChange={handleChange}
            style={{ display: "block", width: "100%", marginBottom: "10px" }}
          />
          <input
            name="videoUrl"
            placeholder="Video link (optional)"
            value={form.videoUrl}
            onChange={handleChange}
            style={{ display: "block", width: "100%", marginBottom: "10px" }}
          />
          <button type="submit">Add lesson</button>
        </form>
      )}
    </div>
  );
}

export default CourseDetails;