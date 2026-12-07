import { useAuth } from "../context/AuthContext.jsx";
import StudentDashboard from "./StudentDashboard.jsx";
import InstructorDashboard from "./InstructorDashboard.jsx";

function Dashboard() {
  const { user } = useAuth();

  return (
    <div style={{ maxWidth: "900px", margin: "20px auto", padding: "0 16px" }}>
      <h1>Welcome, {user.name}</h1>
      {user.role === "instructor" ? (
        <InstructorDashboard />
      ) : (
        <StudentDashboard />
      )}
    </div>
  );
}

export default Dashboard;