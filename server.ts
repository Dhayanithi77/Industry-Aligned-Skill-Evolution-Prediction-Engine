import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("platform.db");


const JWT_SECRET = process.env.JWT_SECRET || "98acedb0efc85b46ba8d173bc049f48251cc32ffc4c5544ca17bfb3a6009d20d0c352bd0e266b45af4d229d26f084ef4f7a39c82decf733ab292beebc5fbe8ac";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT, -- 'student', 'college', 'enterprise'
    name TEXT,
    district TEXT,
    college_id INTEGER, -- For students to associate with a college
    profile_data TEXT, -- JSON blob for specific role data
    FOREIGN KEY(college_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    category TEXT,
    demand_score REAL,
    growth_rate REAL,
    automation_risk REAL,
    historical_data TEXT -- JSON blob of yearly frequency
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    college_id INTEGER,
    name TEXT,
    domain TEXT,
    syllabus TEXT,
    alignment_score REAL,
    FOREIGN KEY(college_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS learning_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    plan_data TEXT,
    FOREIGN KEY(student_id) REFERENCES users(id)
  );
`);

// Seed Data if empty
const skillCount = db.prepare("SELECT COUNT(*) as count FROM skills").get() as any;
if (skillCount.count === 0) {
  const initialSkills = [
    { name: "AI Engineer", category: "Tech", demand: 95, growth: 25, risk: 5, history: [40, 45, 55, 70, 85, 95] },
    { name: "Data Scientist", category: "Tech", demand: 88, growth: 15, risk: 10, history: [50, 55, 65, 75, 82, 88] },
    { name: "Cloud Architect", category: "Tech", demand: 92, growth: 18, risk: 8, history: [30, 45, 60, 75, 85, 92] },
    { name: "Manual Tester", category: "Tech", demand: 40, growth: -10, risk: 65, history: [80, 75, 65, 55, 45, 40] },
    { name: "UI/UX Designer", category: "Design", demand: 85, growth: 12, risk: 15, history: [60, 65, 70, 75, 80, 85] },
  ];

  const insertSkill = db.prepare("INSERT INTO skills (name, category, demand_score, growth_rate, automation_risk, historical_data) VALUES (?, ?, ?, ?, ?, ?)");
  initialSkills.forEach(s => {
    insertSkill.run(s.name, s.category, s.demand, s.growth, s.risk, JSON.stringify(s.history));
  });
}

// Seed Courses if empty
const courseCount = db.prepare("SELECT COUNT(*) as count FROM courses").get() as any;
if (courseCount.count === 0) {
  const initialCourses = [
    { name: "Full Stack Web Development", domain: "Computer Science", syllabus: "HTML, CSS, JS, React, Node.js, Express, SQL, NoSQL, Deployment", alignment: 85 },
    { name: "Artificial Intelligence & Machine Learning", domain: "Data Science", syllabus: "Python, Linear Algebra, Probability, Supervised Learning, Unsupervised Learning, Neural Networks, Deep Learning", alignment: 92 },
    { name: "Cloud Computing & DevOps", domain: "Information Technology", syllabus: "AWS, Azure, Docker, Kubernetes, CI/CD Pipelines, Infrastructure as Code, Monitoring", alignment: 88 },
  ];

  const insertCourse = db.prepare("INSERT INTO courses (name, domain, syllabus, alignment_score) VALUES (?, ?, ?, ?)");
  initialCourses.forEach(c => {
    insertCourse.run(c.name, c.domain, c.syllabus, c.alignment);
  });
}

// Seed Colleges if empty
const collegeCount = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'college'").get() as any;
if (collegeCount.count === 0) {
  const initialColleges = [
    { name: "Excel Engineering College", email: "contact@excel.edu", district: "Namakkal" },
    { name: "Sathyabama College", email: "info@sathyabama.ac.in", district: "Chennai" }
  ];

  const insertCollege = db.prepare("INSERT INTO users (email, password, role, name, district) VALUES (?, ?, ?, ?, ?)");
  initialColleges.forEach(c => {
    // Using a dummy hashed password for seeded colleges
    const dummyHash = bcrypt.hashSync("college123", 10);
    const info = insertCollege.run(c.email, dummyHash, 'college', c.name, c.district);
    
    // Add a sample course for each college
    const collegeId = info.lastInsertRowid;
    const insertCourse = db.prepare("INSERT INTO courses (college_id, name, domain, syllabus, alignment_score) VALUES (?, ?, ?, ?, ?)");
    if (c.name === "Excel Engineering College") {
      insertCourse.run(collegeId, "Robotics & Automation", "Computer Science", "Sensors, Actuators, Control Systems, Robot Kinematics, AI in Robotics", 89);
    } else {
      insertCourse.run(collegeId, "Marine Engineering", "Engineering", "Ship Construction, Marine Engines, Naval Architecture, Marine Safety", 84);
    }
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- Auth Routes ---
  app.post("/api/auth/register", async (req, res) => {
    const { email, password, role, name, district, college_id } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      const info = db.prepare("INSERT INTO users (email, password, role, name, district, college_id) VALUES (?, ?, ?, ?, ?, ?)").run(email, hashedPassword, role, name, district, college_id);
      const token = jwt.sign({ id: info.lastInsertRowid, role }, JWT_SECRET);
      res.json({ token, user: { id: info.lastInsertRowid, email, role, name, district, college_id } });
    } catch (e) {
      res.status(400).json({ error: "User already exists" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (user && await bcrypt.compare(password, user.password)) {
      const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
      res.json({ token, user: { id: user.id, email: user.email, role: user.role, name: user.name, district: user.district, college_id: user.college_id } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.get("/api/colleges", (req, res) => {
    const colleges = db.prepare("SELECT id, name, district FROM users WHERE role = 'college'").all();
    res.json(colleges);
  });

  app.get("/api/college/students", (req, res) => {
    const collegeId = req.query.collegeId;
    if (!collegeId) return res.status(400).json({ error: "College ID required" });
    
    const students = db.prepare(`
      SELECT u.id, u.name, u.email, lp.plan_data 
      FROM users u 
      LEFT JOIN learning_plans lp ON u.id = lp.student_id
      WHERE u.role = 'student' AND u.college_id = ?
    `).all(collegeId);

    res.json(students.map((s: any) => ({
      ...s,
      plan_data: JSON.parse(s.plan_data || "{}")
    })));
  });

  // --- Skill Data API ---
  app.get("/api/skills/market", (req, res) => {
    const skills = db.prepare("SELECT * FROM skills").all();
    res.json(skills.map((s: any) => ({
      ...s,
      historical_data: JSON.parse(s.historical_data || "[]")
    })));
  });

  // --- Course API ---
  app.get("/api/courses", (req, res) => {
    const courses = db.prepare("SELECT * FROM courses").all();
    res.json(courses);
  });

  app.post("/api/courses", (req, res) => {
    const { college_id, name, domain, syllabus, alignment_score } = req.body;
    try {
      const info = db.prepare("INSERT INTO courses (college_id, name, domain, syllabus, alignment_score) VALUES (?, ?, ?, ?, ?)").run(college_id, name, domain, syllabus, alignment_score);
      res.json({ id: info.lastInsertRowid });
    } catch (e) {
      res.status(400).json({ error: "Failed to create course" });
    }
  });

  // --- AI Analysis Endpoints (Proxies to Gemini logic) ---
  // These will be called by the frontend, but we can also have server-side AI processing
  app.post("/api/analyze/curriculum", async (req, res) => {
    // This would ideally call Gemini. For now, we'll return mock data or handle it in frontend
    res.json({ message: "Analysis triggered" });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
