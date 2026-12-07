# LearnSphere: Learning Management System

LearnSphere is a full stack web application where instructors create courses and lessons, and students enroll, study and track their progress.

Built with the MERN stack: **MongoDB, Express, React and Node.js**.

## Features

- Signup and login with JWT authentication and hashed passwords
- Two roles: **student** and **instructor**, with role based access
- Course catalog with search
- Instructors can create, edit and delete their own courses
- Instructors can add and delete lessons
- Students can enroll in courses (lesson content unlocks after enrolling)
- Mark lessons as complete, with a progress bar
- Separate dashboards for students and instructors
- Protected routes for logged in users only

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios, Context API |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens (JWT), bcryptjs |

## Project Structure

```
learnsphere/
├── client/            React frontend
│   └── src/
│       ├── api/           axios setup
│       ├── components/    reusable components
│       ├── context/       auth context
│       └── pages/         app pages
└── server/            Express backend
    ├── middleware/    auth checks (protect, instructorOnly)
    ├── models/        User, Course, Lesson, Enrollment
    ├── routes/        auth, courses, lessons, enroll
    ├── seed.js        fills the database with demo data
    └── server.js
```

## How to Run

You need Node.js and MongoDB installed.

### 1. Backend

```
cd server
npm install
```

Create a file named `.env` inside `server` with:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/learnsphere
JWT_SECRET=choose_any_secret_text
```

Then start the server:

```
npm run dev
```

Optional: fill the database with demo courses:

```
node seed.js
```

### 2. Frontend

In a second terminal:

```
cd client
npm install
npm run dev
```

Open http://localhost:5173

## API Overview

| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/courses | Public |
| GET | /api/courses/:id | Public |
| POST, PUT, DELETE | /api/courses | Instructor (owner) |
| GET | /api/courses/:id/lessons | Public |
| POST | /api/courses/:id/lessons | Instructor (owner) |
| DELETE | /api/lessons/:id | Instructor (owner) |
| POST | /api/enroll/:courseId | Student |
| GET | /api/enroll/my | Logged in |
| PUT | /api/enroll/:courseId/complete/:lessonId | Student |

## Author

Adarsh, B.E. Computer Science and Engineering, Atria Institute of Technology