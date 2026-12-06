import axios from "axios";

// All requests start with this address
const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

export default API;