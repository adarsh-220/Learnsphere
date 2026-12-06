import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios.js";

function Signup() {
  const navigate = useNavigate();

  // One state object holds all the form fields
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });
  const [error, setError] = useState("");

  // Runs every time the user types in any field
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Runs when the form is submitted
  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the page from reloading
    setError("");

    try {
      await API.post("/auth/register", form);
      alert("Signup successful! Please login.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div style={{ maxWidth: "350px", margin: "40px auto" }}>
      <h2>Create your account</h2>

      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Full name"
          value={form.name}
          onChange={handleChange}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />
        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        >
          <option value="student">Student</option>
          <option value="instructor">Instructor</option>
        </select>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit">Sign up</button>
      </form>
    </div>
  );
}

export default Signup;