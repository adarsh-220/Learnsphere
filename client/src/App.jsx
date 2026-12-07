import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Courses from "./pages/Courses.jsx";
import CourseDetails from "./pages/CourseDetails.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function App() {
  const { user, logout } = useAuth();

  return (
    <BrowserRouter>
      <nav style={{ padding: "10px", background: "#fff" }}>
        <Link to="/" style={{ marginRight: "15px" }}>Home</Link>
        <Link to="/courses" style={{ marginRight: "15px" }}>Courses</Link>

        {user ? (
          <>
            <span style={{ marginRight: "15px" }}>
              Hello, {user.name} ({user.role})
            </span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ marginRight: "15px" }}>Login</Link>
            <Link to="/signup">Signup</Link>
          </>
        )}
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:id" element={<CourseDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;