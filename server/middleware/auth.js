import jwt from "jsonwebtoken";

// Checks that the request has a valid token
export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not logged in" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    next(); // let the request continue
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// Checks that the logged in user is an instructor
export const instructorOnly = (req, res, next) => {
  if (req.user.role !== "instructor") {
    return res.status(403).json({ message: "Only instructors can do this" });
  }
  next();
};