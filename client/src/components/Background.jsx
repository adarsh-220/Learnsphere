import {
  FiCode,
  FiTerminal,
  FiDatabase,
  FiCpu,
  FiAward,
  FiGitBranch,
} from "react-icons/fi";
import {
  FaGraduationCap,
  FaBook,
  FaLightbulb,
  FaLaptopCode,
} from "react-icons/fa";

// Code snippets that float in the page margins
const snippets = [
  {
    top: "9%",
    left: "1.5%",
    text: `const [courses, setCourses] = useState([]);

useEffect(() => {
  API.get("/courses")
    .then((res) => setCourses(res.data));
}, []);`,
  },
  {
    top: "55%",
    left: "1%",
    text: `router.get("/", async (req, res) => {
  const courses = await Course.find();
  res.json(courses);
});`,
  },
  {
    top: "14%",
    right: "1.5%",
    text: `db.courses
  .find({ category: "Web Development" })
  .sort({ createdAt: -1 });`,
  },
  {
    top: "47%",
    right: "1.5%",
    text: `const token = jwt.sign(
  { id: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);`,
  },
  {
    bottom: "6%",
    left: "9%",
    text: `.card:hover {
  transform: translateY(-6px);
}`,
  },
  {
    bottom: "5%",
    right: "10%",
    text: `$ git add .
$ git commit -m "keep learning"
$ git push`,
  },
];

// Floating icons
const icons = [
  { Icon: FaGraduationCap, size: 64, top: "7%", left: "20%", delay: "0s" },
  { Icon: FaBook, size: 48, top: "20%", right: "18%", delay: "1s" },
  { Icon: FiCode, size: 56, top: "38%", left: "6%", delay: "2s" },
  { Icon: FaLightbulb, size: 46, top: "62%", right: "6%", delay: "0.5s" },
  { Icon: FaLaptopCode, size: 60, bottom: "12%", left: "24%", delay: "1.5s" },
  { Icon: FiTerminal, size: 50, bottom: "18%", right: "22%", delay: "2.5s" },
  { Icon: FiDatabase, size: 46, top: "78%", left: "4%", delay: "3s" },
  { Icon: FiCpu, size: 44, top: "5%", right: "34%", delay: "1.2s" },
  { Icon: FiAward, size: 46, top: "70%", right: "30%", delay: "2.2s" },
  { Icon: FiGitBranch, size: 42, top: "30%", left: "30%", delay: "3.2s" },
];

// Tilted sticker badges
const stickers = [
  { label: "</> keep coding", color: "#6366f1", top: "26%", left: "3%", rotate: "-7deg" },
  { label: "npm run dev", color: "#10b981", top: "72%", left: "13%", rotate: "5deg" },
  { label: "learn . build . ship", color: "#ec4899", top: "34%", right: "3%", rotate: "6deg" },
  { label: "{ curious: true }", color: "#f59e0b", bottom: "30%", right: "4%", rotate: "-5deg" },
  { label: "console.log('hello')", color: "#0ea5e9", top: "88%", right: "28%", rotate: "-4deg" },
];

function Background() {
  return (
    <div className="bg-layer" aria-hidden="true">
      {icons.map(({ Icon, size, delay, ...pos }, i) => (
        <Icon
          key={i}
          size={size}
          className="bg-icon"
          style={{ ...pos, animationDelay: delay }}
        />
      ))}

      {snippets.map(({ text, ...pos }, i) => (
        <pre key={i} className="bg-code" style={pos}>
          {text}
        </pre>
      ))}

      {stickers.map(({ label, color, rotate, ...pos }, i) => (
        <span
          key={i}
          className="bg-sticker"
          style={{ ...pos, color, borderColor: color, "--r": rotate }}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

export default Background;