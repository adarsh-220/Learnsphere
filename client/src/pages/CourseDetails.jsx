import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiLock,
  FiCheckCircle,
  FiChevronDown,
  FiTrash2,
  FiPlus,
  FiUser,
  FiLayers,
} from "react-icons/fi";
import API from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { pickGradient } from "../utils/gradient.js";
import Reviews from "../components/Reviews.jsx";

// Turns a normal YouTube link into an embeddable one.
// Returns null if the link is not a YouTube link.
const getEmbedUrl = (url) => {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
};

// A circle that fills up as the percent grows
function ProgressRing({ percent }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="ring">
      <svg width="86" height="86" viewBox="0 0 86 86">
        <circle cx="43" cy="43" r={radius} className="ring-bg" />
        <circle
          cx="43"
          cy="43"
          r={radius}
          className="ring-fg"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="ring-text">{percent}%</span>
    </div>
  );
}

function CourseDetails() {
  const { id } = useParams(); // the course id from the URL
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", content: "", videoUrl: "" });

  const [enrolled, setEnrolled] = useState(false);
  const [completed, setCompleted] = useState([]); // ids of finished lessons
  const [openId, setOpenId] = useState(null); // which lesson is expanded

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
      toast.success("Lesson added");
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add lesson");
    }
  };

  const deleteLesson = async (lessonId) => {
    if (!window.confirm("Delete this lesson?")) return;
    try {
      await API.delete(`/lessons/${lessonId}`);
      toast.success("Lesson deleted");
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete lesson");
    }
  };

  const enroll = async () => {
    try {
      await API.post(`/enroll/${id}`);
      toast.success("You are enrolled. Happy learning!");
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not enroll");
    }
  };

  const markComplete = async (lessonId) => {
    try {
      const res = await API.put(`/enroll/${id}/complete/${lessonId}`);
      setCompleted(res.data.completedLessons);

      if (res.data.completedLessons.length === lessons.length) {
        toast.success("Course completed! Great work!");
      } else {
        toast.success("Lesson completed");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update progress");
    }
  };

  const toggleLesson = (lessonId) => {
    setOpenId(openId === lessonId ? null : lessonId);
  };

  if (error) return <p className="page">{error}</p>;
  if (!course) return <p className="page">Loading...</p>;

  return (
    <div className="page">
      <Link to="/courses" className="back-link">
        Back to courses
      </Link>

      {/* Hero banner */}
      <div
        className="course-hero"
        style={{ background: pickGradient(course.title) }}
      >
        <div>
          <span className="badge">{course.category}</span>
          <h1>{course.title}</h1>
          <p>{course.description}</p>
          <div className="hero-meta">
            <span>
              <FiUser /> {course.instructor?.name}
            </span>
            <span>
              <FiLayers /> {lessons.length} lessons
            </span>
          </div>
        </div>

        <div className="hero-side">
          {!user && (
            <Link to="/login" className="hero-link">
              Login to enroll
            </Link>
          )}
          {isStudent && !enrolled && (
            <button className="hero-btn" onClick={enroll}>
              Enroll now
            </button>
          )}
                    {isStudent && enrolled && (
            <>
              <ProgressRing percent={percent} />
              <small>
                {completed.length} of {lessons.length} lessons done
              </small>
              {percent === 100 && (
                <Link to={`/certificate/${id}`} className="hero-link">
                  View certificate
                </Link>
              )}
            </>
          )}
          {isOwner && <small>You are the instructor of this course</small>}
        </div>
      </div>

      {/* Lessons */}
      <h2 className="section-title">Lessons ({lessons.length})</h2>
      {lessons.length === 0 && (
        <p className="empty-state">No lessons yet. Check back soon.</p>
      )}

      {lessons.map((lesson) => {
        const isDone = completed.includes(lesson._id);
        const isOpen = openId === lesson._id && canView;
        const embedUrl = getEmbedUrl(lesson.videoUrl);

        return (
          <div key={lesson._id} className="lesson-item">
            <div
              className="lesson-header"
              onClick={() =>
                canView
                  ? toggleLesson(lesson._id)
                  : toast("Enroll in this course to open its lessons")
              }
            >
              <span className={`lesson-num ${isDone ? "done" : ""}`}>
                {isDone ? <FiCheckCircle /> : lesson.order}
              </span>
              <span className="lesson-title">{lesson.title}</span>

              {!canView && (
                <span className="lesson-state">
                  <FiLock /> Locked
                </span>
              )}
              {canView && (
                <FiChevronDown
                  className={`chevron ${isOpen ? "open" : ""}`}
                />
              )}
            </div>

            {isOpen && (
              <div className="lesson-content">
                {embedUrl && (
                  <div className="video-wrap">
                    <iframe
                      src={embedUrl}
                      title={lesson.title}
                      allowFullScreen
                    />
                  </div>
                )}

                {lesson.videoUrl && !embedUrl && (
                  <p>
                    <a href={lesson.videoUrl} target="_blank" rel="noreferrer">
                      Watch video
                    </a>
                  </p>
                )}

                {lesson.content && <p>{lesson.content}</p>}

                <div className="lesson-actions">
                  {isStudent && enrolled && !isDone && (
                    <button onClick={() => markComplete(lesson._id)}>
                      <FiCheckCircle /> Mark as complete
                    </button>
                  )}
                  {isOwner && (
                    <button
                      className="btn-danger"
                      onClick={() => deleteLesson(lesson._id)}
                    >
                      <FiTrash2 /> Delete lesson
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Add lesson form, only for the course owner */}
      {isOwner && (
        <form onSubmit={addLesson} className="owner-form">
          <h3>Add a lesson</h3>
          <input
            name="title"
            placeholder="Lesson title"
            value={form.title}
            onChange={handleChange}
          />
          <textarea
            name="content"
            placeholder="Lesson content"
            value={form.content}
            onChange={handleChange}
          />
          <input
            name="videoUrl"
            placeholder="YouTube link (optional)"
            value={form.videoUrl}
            onChange={handleChange}
          />
          <button type="submit">
            <FiPlus /> Add lesson
          </button>
        </form>
      )}

      {/* Ratings and reviews */}
      <Reviews courseId={id} canReview={isStudent && enrolled} />
    </div>
  );
}

export default CourseDetails;