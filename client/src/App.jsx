import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
} from "react-router-dom";
import { FiBookOpen, FiGrid, FiLogOut } from "react-icons/fi";
import toast from "react-hot-toast";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Courses from "./pages/Courses.jsx";
import CourseDetails from "./pages/CourseDetails.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Certificate from "./pages/Certificate.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Background from "./components/Background.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function App() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
  };

  return (
    <BrowserRouter>
      <Background />

      <nav className="navbar">
        <Link to="/" className="brand">
          <FiBookOpen />
          <span className="brand-text">LearnSphere</span>
        </Link>

        <div className="nav-links">
          <NavLink to="/courses">Courses</NavLink>

          {user ? (
            <>
              <NavLink to="/dashboard">
                <FiGrid /> Dashboard
              </NavLink>
              <span className="nav-user">
                <span className="avatar">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                {user.name} ({user.role})
              </span>
              <button onClick={handleLogout}>
                <FiLogOut /> Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/signup">Signup</NavLink>
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:id" element={<CourseDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/certificate/:id"
          element={
            <ProtectedRoute>
              <Certificate />
            </ProtectedRoute>
          }
        />
      </Routes>


    </BrowserRouter>
  );
}

export default App;