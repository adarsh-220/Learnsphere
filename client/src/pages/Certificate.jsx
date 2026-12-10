import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { FiPrinter, FiAward } from "react-icons/fi";
import API from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

function Certificate() {
  const { id } = useParams(); // the course id from the URL
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [completedAll, setCompletedAll] = useState(null); // null = still checking

  useEffect(() => {
    const load = async () => {
      try {
        const courseRes = await API.get(`/courses/${id}`);
        const lessonsRes = await API.get(`/courses/${id}/lessons`);
        const statusRes = await API.get(`/enroll/status/${id}`);

        const lessons = lessonsRes.data;
        const completed = statusRes.data.completedLessons;

        // The certificate is only shown if every lesson is finished
        const allDone =
          statusRes.data.enrolled &&
          lessons.length > 0 &&
          lessons.every((l) => completed.includes(l._id));

        setCourse(courseRes.data);
        setCompletedAll(allDone);
      } catch (err) {
        console.error(err);
        setCompletedAll(false);
      }
    };
    load();
  }, [id]);

  if (completedAll === null) return <p className="page">Loading...</p>;

  if (user.role !== "student" || !completedAll) {
    return (
      <div className="page">
        <p className="empty-state">
          The certificate is available to students who have completed every
          lesson of this course.
        </p>
        <p style={{ textAlign: "center" }}>
          <Link to={`/courses/${id}`}>Back to the course</Link>
        </p>
      </div>
    );
  }

  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // A short certificate id built from the course id and the user id
  const certId = `LS-${id.slice(-6).toUpperCase()}-${user.id
    .slice(-4)
    .toUpperCase()}`;

  return (
    <div className="page">
      <div className="no-print cert-actions">
        <Link to={`/courses/${id}`}>Back to the course</Link>
        <button onClick={() => window.print()}>
          <FiPrinter /> Print or save as PDF
        </button>
      </div>

      <div className="cert">
        <div className="cert-inner">
          <FiAward className="cert-icon" />
          <p className="cert-label">Certificate of Completion</p>
          <p className="cert-text">This is to certify that</p>
          <h1 className="cert-name">{user.name}</h1>
          <p className="cert-text">has successfully completed the course</p>
          <h2 className="cert-course">{course.title}</h2>
          <p className="cert-text">
            taught by {course.instructor?.name} on LearnSphere
          </p>

          <div className="cert-footer">
            <div>
              <strong>{today}</strong>
              <span>Date of issue</span>
            </div>
            <div>
              <strong className="cert-brand">LearnSphere</strong>
              <span>Learning Management System</span>
            </div>
            <div>
              <strong>{certId}</strong>
              <span>Certificate ID</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Certificate;