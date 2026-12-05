import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config(); // load values from the .env file

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());          // allow React to call this server
app.use(express.json());  // read JSON data sent from React

// Test route
app.get("/", (req, res) => {
  res.send("LearnSphere API is running");
});

// Connect to MongoDB first, then start the server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
  });