import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Course from "./models/Course.js";
import Lesson from "./models/Lesson.js";

dotenv.config();

// Find a user by email, or create one if missing
const getOrCreateInstructor = async (name, email) => {
  let user = await User.findOne({ email });
  if (!user) {
    const password = await bcrypt.hash("test1234", 10);
    user = await User.create({ name, email, password, role: "instructor" });
    console.log(`Created instructor ${email}`);
  }
  return user;
};

const demoCourses = [
  {
    owner: "teacher1@test.com",
    title: "HTML and CSS Fundamentals",
    category: "Web Development",
    description:
      "Build your first web pages and learn how to style them from scratch.",
    lessons: [
      ["What is HTML?", "HTML describes the structure of a web page using tags like headings, paragraphs and links."],
      ["Styling with CSS", "CSS controls colors, fonts and spacing. You attach it to HTML using selectors."],
      ["Layouts with Flexbox", "Flexbox lets you arrange elements in rows or columns without fighting the page."],
    ],
  },
  {
    owner: "teacher1@test.com",
    title: "JavaScript Essentials",
    category: "Programming",
    description:
      "Learn variables, functions and the DOM, the core skills behind every web app.",
    lessons: [
      ["Variables and Data Types", "Use let and const to store numbers, text and true or false values."],
      ["Functions and Arrays", "Functions group reusable code, and arrays store lists of values."],
      ["Working with the DOM", "The DOM lets JavaScript read and change what is shown on the page."],
    ],
  },
  {
    owner: "teacher1@test.com",
    title: "Node.js and Express Basics",
    category: "Backend",
    description:
      "Create a server, define API routes and send data to a front end.",
    lessons: [
      ["What is a Server?", "A server listens for requests and sends back responses, usually as JSON."],
      ["Routes and Middleware", "Routes map URLs to code, and middleware runs checks before a route."],
      ["Connecting to a Database", "Mongoose lets Node save and read data from MongoDB."],
    ],
  },
  {
    owner: "teacher2@test.com",
    title: "MongoDB for Beginners",
    category: "Database",
    description:
      "Understand documents, collections and how to store real application data.",
    lessons: [
      ["Documents and Collections", "MongoDB stores data as JSON like documents grouped into collections."],
      ["CRUD Operations", "Create, read, update and delete are the four basic database actions."],
      ["Relationships Between Data", "Documents can reference each other using ids, like a course and its lessons."],
    ],
  },
  {
    owner: "teacher2@test.com",
    title: "Python Programming Basics",
    category: "Programming",
    description:
      "Start coding with Python, one of the easiest and most popular languages.",
    lessons: [
      ["Your First Python Program", "Print text, use variables and run a script from the terminal."],
      ["Loops and Conditions", "Use if statements and loops to make decisions and repeat work."],
      ["Lists and Dictionaries", "Store collections of values and look them up by key."],
    ],
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const owners = {
    "teacher1@test.com": await getOrCreateInstructor("Teacher One", "teacher1@test.com"),
    "teacher2@test.com": await getOrCreateInstructor("Teacher Two", "teacher2@test.com"),
  };

  for (const item of demoCourses) {
    const exists = await Course.findOne({ title: item.title });
    if (exists) {
      console.log(`Skipped (already exists): ${item.title}`);
      continue;
    }

    const course = await Course.create({
      title: item.title,
      description: item.description,
      category: item.category,
      instructor: owners[item.owner]._id,
    });

    for (let i = 0; i < item.lessons.length; i++) {
      await Lesson.create({
        course: course._id,
        title: item.lessons[i][0],
        content: item.lessons[i][1],
        order: i + 1,
      });
    }
    console.log(`Added: ${item.title}`);
  }

  await mongoose.disconnect();
  console.log("Done");
};

run().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});