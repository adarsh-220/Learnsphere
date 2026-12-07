import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

function CourseDetails() {
  const { id } = useParams(); // the course id from the URL
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", content: "", videoUrl: "" });

  // Enrollment info (only used for students)
  const [enrolled, setEnrolled] = useState(false);
  const [completed, setCompleted] = useState([]); // ids of finished lessons

  const isOwner = user && course && course.instructor?._id === user.id;
  const isStudent = user && user.role === "student";
  const canView = isOwner || enrolled; // who may read lesson content

  const percent =
    lessons.length === 0
      ? 0
      : Math.round((completed.length / lessons.length) * 100);

  const loadData = async () => {
    try {
      const courseRes = await API.get(`/courses/${id}`);
      const lessonsRes = await API.get(`/courses/${id}/lessons`);
      setCourse(courseRes.data);
      setLessons(lessonsRes.data);

      if (isStudent) {
        const statusRes = await API.get(`/enroll/status/${id}`);
        setEnrolled(statusRes.data.enrolled);
        setCompleted(statusRes.data.completedLessons);
      } else {
        setEnrolled(false);
        setCompleted([]);
      }
    } catch (err) {
      setError("Could not load this course");
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addLesson = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/courses/${id}/lessons`, form);
      setForm({ title: "", content: "", videoUrl: "" });
      loadData();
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

  const enroll = async () => {
    try {
      await API.post(`/enroll/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Could not enroll");
    }
  };

  const markComplete = async (lessonId) => {
    try {
      const res = await API.put(`/enroll/${id}/complete/${lessonId}`);
      setCompleted(res.data.completedLessons);
    } catch (err) {
      alert(err.response?.data?.message || "Could not update progress");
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

      {/* Enroll area, changes depending on who is looking */}
      {!user && (
        <p>
          <Link to="/login">Login</Link> as a student to enroll in this course.
        </p>
      )}
      {isStudent && !enrolled && <button onClick={enroll}>Enroll now</button>}
      {isStudent && enrolled && (
        <div style={{ margin: "10px 0" }}>
          <strong>
            Enrolled | {completed.length} of {lessons.length} lessons done (
            {percent}%)
          </strong>
          <div
            style={{
              background: "#ddd",
              borderRadius: "6px",
              height: "12px",
              marginTop: "6px",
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
        </div>
      )}

      <h3>Lessons ({lessons.length})</h3>
      {lessons.length === 0 && <p>No lessons yet.</p>}

      {lessons.map((lesson) => {
        const isDone = completed.includes(lesson._id);
        return (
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
              {lesson.order}. {lesson.title} {isDone && "(Completed)"}
            </strong>

            {canView ? (
              <>
                {lesson.content && <p>{lesson.content}</p>}
                {lesson.videoUrl && (
                  <p>
                    <a href={lesson.videoUrl} target="_blank" rel="noreferrer">
                      Watch video
                    </a>
                  </p>
                )}
              </>
            ) : (
              <p style={{ color: "#777" }}>Enroll to view this lesson.</p>
            )}

            {isStudent && enrolled && !isDone && (
              <button onClick={() => markComplete(lesson._id)}>
                Mark as complete
              </button>
            )}

            {isOwner && (
              <button onClick={() => deleteLesson(lesson._id)}>Delete</button>
            )}
          </div>
        );
      })}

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