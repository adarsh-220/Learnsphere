import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Home() {
  const { user } = useAuth();

  return (
    <div>
      <div className="hero">
        <h1>Learn without limits with LearnSphere</h1>
        <p>
          Browse courses, enroll in one click, and track your progress lesson by
          lesson.
        </p>

        <div className="hero-actions">
          {user ? (
            <Link to="/dashboard" className="btn-link">
              Go to my dashboard
            </Link>
          ) : (
            <>
              <Link to="/signup" className="btn-link">
                Get started
              </Link>
              <Link to="/courses" className="btn-link secondary">
                Browse courses
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="features">
        <div className="feature">
          <h3>For students</h3>
          <p>Enroll in courses, watch lessons and see your progress grow.</p>
        </div>
        <div className="feature">
          <h3>For instructors</h3>
          <p>Create courses, add lessons and manage everything in one place.</p>
        </div>
        <div className="feature">
          <h3>Secure by design</h3>
          <p>Passwords are hashed and every action is checked by role.</p>
        </div>
      </div>
    </div>
  );
}

export default Home;