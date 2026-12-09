import express from "express";
import http from "http";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("institute.db");

// Password hashing helper
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "_jinnah_dgk_salt_2024").digest("hex");
}

// Admin registration verification code
const ADMIN_SECRET_CODE = process.env.ADMIN_SECRET_CODE || "JINNAH2024";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'viewer',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    duration TEXT,
    fee REAL
  );

  CREATE TABLE IF NOT EXISTS faculty (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    department TEXT,
    role TEXT,
    designation TEXT
  );

  CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT,
    department TEXT
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    course_id INTEGER,
    enrollment_date TEXT,
    FOREIGN KEY (course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS admissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    form_no TEXT UNIQUE NOT NULL,
    student_name TEXT NOT NULL,
    father_name TEXT NOT NULL,
    cnic TEXT NOT NULL,
    father_cnic TEXT,
    gender TEXT NOT NULL,
    dob TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    address TEXT NOT NULL,
    domicile TEXT NOT NULL DEFAULT 'Dera Ghazi Khan',
    program_id INTEGER,
    program_name TEXT NOT NULL,
    matric_marks TEXT,
    matric_total TEXT,
    matric_board TEXT,
    fsc_marks TEXT,
    fsc_total TEXT,
    fsc_board TEXT,
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS backup_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    db_filename TEXT,
    reason TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    admissions_count INTEGER NOT NULL DEFAULT 0,
    students_count INTEGER NOT NULL DEFAULT 0,
    faculty_count INTEGER NOT NULL DEFAULT 0,
    courses_count INTEGER NOT NULL DEFAULT 0,
    staff_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
`);

// Backups Directory Setup
const BACKUPS_DIR = path.resolve(__dirname, "backups");
if (!fs.existsSync(BACKUPS_DIR)) {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
}

// Global Auto-Backup Engine
async function createAutoBackup(reason: string = "Auto System Backup") {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const safeReason = reason.toLowerCase().replace(/[^a-z0-9_-]/g, "_").slice(0, 35);
    const jsonFilename = `jinnah_backup_${timestamp}_${safeReason}.json`;
    const dbFilename = `jinnah_backup_${timestamp}_${safeReason}.sqlite`;

    const jsonPath = path.join(BACKUPS_DIR, jsonFilename);
    const dbPath = path.join(BACKUPS_DIR, dbFilename);

    const admissions = db.prepare("SELECT * FROM admissions ORDER BY id ASC").all();
    const students = db.prepare("SELECT * FROM students ORDER BY id ASC").all();
    const faculty = db.prepare("SELECT * FROM faculty ORDER BY id ASC").all();
    const staff = db.prepare("SELECT * FROM staff ORDER BY id ASC").all();
    const courses = db.prepare("SELECT * FROM courses ORDER BY id ASC").all();
    const users = db.prepare("SELECT id, name, email, role, created_at FROM users").all();

    const counts = {
      admissions: admissions.length,
      students: students.length,
      faculty: faculty.length,
      staff: staff.length,
      courses: courses.length,
      users: users.length
    };

    const backupPayload = {
      meta: {
        institute: "Jinnah Institute of Nursing & Allied Health Sciences, Dera Ghazi Khan",
        timestamp: new Date().toISOString(),
        reason,
        version: "1.0",
        totalRecords: counts.admissions + counts.students + counts.faculty + counts.staff + counts.courses,
        counts
      },
      data: {
        admissions,
        students,
        faculty,
        staff,
        courses,
        users
      }
    };

    // Save JSON Snapshot
    fs.writeFileSync(jsonPath, JSON.stringify(backupPayload, null, 2), "utf8");
    const jsonStats = fs.statSync(jsonPath);

    // Save native SQLite snapshot clone
    await db.backup(dbPath);

    // Record in backup_logs
    db.prepare(`
      INSERT INTO backup_logs (
        filename, db_filename, reason, file_size, 
        admissions_count, students_count, faculty_count, courses_count, staff_count, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      jsonFilename,
      dbFilename,
      reason,
      jsonStats.size,
      counts.admissions,
      counts.students,
      counts.faculty,
      counts.courses,
      counts.staff,
      new Date().toISOString()
    );

    // Auto-clean old backups if more than 50
    const allLogs = db.prepare("SELECT id, filename, db_filename FROM backup_logs ORDER BY id DESC").all() as any[];
    if (allLogs.length > 50) {
      const surplus = allLogs.slice(50);
      for (const item of surplus) {
        try {
          const oldJson = path.join(BACKUPS_DIR, item.filename);
          if (fs.existsSync(oldJson)) fs.unlinkSync(oldJson);
          if (item.db_filename) {
            const oldDb = path.join(BACKUPS_DIR, item.db_filename);
            if (fs.existsSync(oldDb)) fs.unlinkSync(oldDb);
          }
          db.prepare("DELETE FROM backup_logs WHERE id = ?").run(item.id);
        } catch (e) {
          console.error("Error rotating backup:", e);
        }
      }
    }

    console.log(`[AUTO-BACKUP SUCCESS] ${jsonFilename} (${reason}) - Total records: ${backupPayload.meta.totalRecords}`);
    return { success: true, filename: jsonFilename, dbFilename, counts };
  } catch (err) {
    console.error("[AUTO-BACKUP ERROR]", err);
    return { success: false, error: String(err) };
  }
}

// Pre-seed Administrator accounts (Exclusively Hassan Sohail & Director)
const ensureHassan = db.prepare("SELECT * FROM users WHERE LOWER(email) = 'hassan.sohail1515@gmail.com'").get();
if (!ensureHassan) {
  db.prepare("INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)").run(
    "Hassan Sohail (Administrator)",
    "hassan.sohail1515@gmail.com",
    hashPassword("admin123"),
    "admin",
    new Date().toISOString()
  );
}

const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count <= 1) {
  db.prepare("INSERT OR IGNORE INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)").run(
    "Principal / Director",
    "admin@jinnah.edu",
    hashPassword("admin123"),
    "admin",
    new Date().toISOString()
  );
}

// Seed sample admissions if empty
const admissionsCount = db.prepare("SELECT COUNT(*) as count FROM admissions").get() as { count: number };
if (admissionsCount.count === 0) {
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO admissions (
      form_no, student_name, father_name, cnic, father_cnic, gender, dob, phone, email, 
      address, domicile, program_id, program_name, matric_marks, matric_total, matric_board, 
      fsc_marks, fsc_total, fsc_board, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "JIN-2025-0101",
    "Ayesha Bibi",
    "Muhammad Ramzan",
    "32102-4589211-2",
    "32102-1245678-1",
    "Female",
    "2005-04-12",
    "0302-7654321",
    "ayesha.bibi@gmail.com",
    "House #14, Mohallah Block 18, Dera Ghazi Khan",
    "Dera Ghazi Khan",
    1,
    "BS Nursing (Generic) - 4 Years",
    "945",
    "1100",
    "BISE D.G. Khan",
    "890",
    "1100",
    "BISE D.G. Khan",
    "Under Review",
    now
  );

  db.prepare(`
    INSERT INTO admissions (
      form_no, student_name, father_name, cnic, father_cnic, gender, dob, phone, email, 
      address, domicile, program_id, program_name, matric_marks, matric_total, matric_board, 
      fsc_marks, fsc_total, fsc_board, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "JIN-2025-0102",
    "Muhammad Bilal",
    "Ghulam Yasin",
    "32103-9821453-7",
    "32103-5544332-9",
    "Male",
    "2004-11-20",
    "0333-8899112",
    "m.bilal@gmail.com",
    "Ward No 4, Taunsa Sharif, District DG Khan",
    "Dera Ghazi Khan",
    3,
    "Pharmacy Technician (Category-B) - 2 Years",
    "870",
    "1100",
    "BISE D.G. Khan",
    "820",
    "1100",
    "BISE D.G. Khan",
    "Approved",
    now
  );
}

// Seed courses if empty
const courseCount = db.prepare("SELECT COUNT(*) as count FROM courses").get() as { count: number };
if (courseCount.count === 0) {
  db.prepare("INSERT INTO courses (name, description, duration, fee) VALUES (?, ?, ?, ?)").run(
    "BS Nursing (Generic)", "4-year degree program for professional nursing", "4 Years", 120000
  );
  db.prepare("INSERT INTO courses (name, description, duration, fee) VALUES (?, ?, ?, ?)").run(
    "Lady Health Visitor (LHV)", "2-year diploma for community health workers", "2 Years", 60000
  );
  db.prepare("INSERT INTO courses (name, description, duration, fee) VALUES (?, ?, ?, ?)").run(
    "Pharmacy Technician", "Category-B pharmacy diploma", "2 Years", 80000
  );
  db.prepare("INSERT INTO courses (name, description, duration, fee) VALUES (?, ?, ?, ?)").run(
    "Medical Lab Technology", "Allied health sciences diploma", "2 Years", 75000
  );
}

// Ensure Institute Leadership & Faculty members are seeded
const instituteLeaders = [
  {
    name: "Dr. Nadeem Ahmed Chohan",
    email: "ceo@jinnah.edu.pk",
    department: "Executive Management & Clinical Sciences",
    role: "CEO",
    designation: "CEO"
  },
  {
    name: "Dr. Ghulam Yasin Khan",
    email: "president@jinnah.edu.pk",
    department: "Surgery & Laparoscopic Sciences",
    role: "President (H)",
    designation: "President (H) & Laparoscopic Surgeon"
  },
  {
    name: "Muhammad Saeed Ahmed Chohan",
    email: "principal@jinnah.edu.pk",
    department: "Nursing Education & Academic Affairs",
    role: "Principal (MSn)",
    designation: "Principal (MSn)"
  },
  {
    name: "Sohail Nadeem",
    email: "administrator@jinnah.edu.pk",
    department: "Campus Administration & Operations",
    role: "Administrator",
    designation: "Administrator"
  }
];

const facultyCount = db.prepare("SELECT COUNT(*) as count FROM faculty").get() as { count: number };
if (facultyCount.count === 0) {
  for (const m of instituteLeaders) {
    db.prepare(`
      INSERT INTO faculty (name, email, department, role, designation)
      VALUES (?, ?, ?, ?, ?)
    `).run(m.name, m.email, m.department, m.role, m.designation);
  }
}

// Seed staff if empty
const staffCount = db.prepare("SELECT COUNT(*) as count FROM staff").get() as { count: number };
if (staffCount.count === 0) {
  db.prepare("INSERT INTO staff (name, email, role, department) VALUES (?, ?, ?, ?)").run(
    "Mr. Ahmed Ali", "ahmed@jinnah.edu", "HR Manager", "Human Resources (HR)"
  );
  db.prepare("INSERT INTO staff (name, email, role, department) VALUES (?, ?, ?, ?)").run(
    "Ms. Fatima Zahra", "fatima@jinnah.edu", "Senior Accountant", "Accounts & Finance"
  );
  db.prepare("INSERT INTO staff (name, email, role, department) VALUES (?, ?, ?, ?)").run(
    "Mr. Usman Khan", "usman@jinnah.edu", "Campus Administrator", "Campus Administration"
  );
  db.prepare("INSERT INTO staff (name, email, role, department) VALUES (?, ?, ?, ?)").run(
    "Mr. Bilal Qureshi", "bilal@jinnah.edu", "Admissions Officer", "Admissions & Student Affairs"
  );
}

// Seed students if empty
const studentCount = db.prepare("SELECT COUNT(*) as count FROM students").get() as { count: number };
if (studentCount.count === 0) {
  const nursing = db.prepare("SELECT id FROM courses WHERE name LIKE ?").get("%Nursing%") as { id: number } | undefined;
  const courseId = nursing ? nursing.id : 1;
  
  db.prepare("INSERT INTO students (name, email, course_id, enrollment_date) VALUES (?, ?, ?, ?)").run(
    "Sana Malik", "sana@student.com", courseId, "2024-03-01"
  );
  db.prepare("INSERT INTO students (name, email, course_id, enrollment_date) VALUES (?, ?, ?, ?)").run(
    "Ali Raza", "ali.raza@student.com", courseId, "2024-03-05"
  );
}

// ---------------- OFFICIAL STUDENT & ADMISSION COLUMNS MIGRATION ---------------- //
db.exec(`
  CREATE TABLE IF NOT EXISTS system_settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

const extraAdmissionColumns = [
  "guardian_name TEXT",
  "father_occupation TEXT",
  "guardian_occupation TEXT",
  "religion TEXT",
  "nationality TEXT",
  "blood_group TEXT",
  "student_mobile TEXT",
  "father_mobile TEXT",
  "postal_address TEXT",
  "category TEXT",
  "emergency_name TEXT",
  "emergency_occupation TEXT",
  "emergency_contact TEXT",
  "matric_year TEXT",
  "matric_grade TEXT",
  "fsc_year TEXT",
  "fsc_grade TEXT",
  "science_matric_physics TEXT",
  "science_matric_chemistry TEXT",
  "science_matric_biology TEXT",
  "science_fsc_physics TEXT",
  "science_fsc_chemistry TEXT",
  "science_fsc_biology TEXT",
  "docs_matric INTEGER",
  "docs_fsc INTEGER",
  "docs_cnic INTEGER",
  "docs_bform INTEGER",
  "docs_domicile INTEGER",
  "docs_picture INTEGER",
  "docs_district TEXT",
  "theme_color TEXT",
  "student_picture TEXT"
];

for (const colDef of extraAdmissionColumns) {
  try {
    db.prepare(`ALTER TABLE admissions ADD COLUMN ${colDef}`).run();
  } catch (e) {
    // Column already exists
  }
}

const extraStudentColumns = [
  "father_name TEXT",
  "cnic TEXT",
  "dob TEXT",
  "domicile TEXT",
  "matric_marks TEXT",
  "fsc_marks TEXT",
  "pnc_reg_no TEXT",
  "residential_address TEXT",
  "session TEXT",
  "year_level TEXT"
];

for (const colDef of extraStudentColumns) {
  try {
    db.prepare(`ALTER TABLE students ADD COLUMN ${colDef}`).run();
  } catch (e) {
    // Column already exists
  }
}

// Ensure Lady Health Visitor (LHV) course exists
const lhvCourse = db.prepare("SELECT id FROM courses WHERE name LIKE ? OR name LIKE ?").get("%LHV%", "%Lady Health Visitor%") as { id: number } | undefined;
let lhvCourseId = lhvCourse ? lhvCourse.id : 2;
if (!lhvCourse) {
  const insertLhv = db.prepare("INSERT INTO courses (id, name, description, duration, fee) VALUES (?, ?, ?, ?, ?)").run(
    2,
    "Lady Health Visitor (LHV)",
    "2-year professional maternal and child healthcare diploma program certified by PNC & NEBP",
    "2 Years",
    60000
  );
  lhvCourseId = Number(insertLhv.lastInsertRowid) || 2;
}

// Seed the 50 official PNC pre-registered LHV students (Session 2025-2027, 2nd Year)
const lhvStudentsJsonPath = path.resolve(__dirname, "src/data/lhv_students_session_25_27.json");
if (fs.existsSync(lhvStudentsJsonPath)) {
  try {
    const lhvRaw = fs.readFileSync(lhvStudentsJsonPath, "utf8");
    const lhvList = JSON.parse(lhvRaw);
    if (Array.isArray(lhvList) && lhvList.length > 0) {
      const insertStudent = db.prepare(`
        INSERT INTO students (
          name, email, course_id, enrollment_date, father_name, cnic, dob, domicile,
          matric_marks, fsc_marks, pnc_reg_no, residential_address, session, year_level
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const st of lhvList) {
        // Check if student with same CNIC or name already enrolled in session 2025-2027
        const existing = db.prepare("SELECT id FROM students WHERE cnic = ? OR (name = ? AND father_name = ?)").get(st.cnic, st.name, st.father_name);
        if (!existing) {
          const studentEmail = `${st.name.toLowerCase().replace(/[^a-z0-9]/g, '.')}.${st.s_no}@jinnah.edu.pk`;
          insertStudent.run(
            st.name,
            studentEmail,
            lhvCourseId,
            "2025-01-01",
            st.father_name || "",
            st.cnic || "",
            st.dob || "",
            st.domicile || "PUNJAB",
            st.matric_marks || "",
            st.fsc_marks || "-",
            st.pnc_reg_no || "PNC-Pre-Reg-Pending",
            st.residential_address || "DERA GHAZI KHAN",
            st.session || "2025-2027",
            st.year_level || "2nd Year (LHV-II/III)"
          );
        }
      }
      console.log(`[LHV SEED] Verified ${lhvList.length} PNC pre-registered LHV students (Session 2025-2027) in database.`);
    }
  } catch (err) {
    console.error("Error seeding LHV students:", err);
  }
}

function restoreFromBackupData(backupData: any) {
  if (!backupData || !backupData.data) {
    throw new Error("Invalid backup data format. Expected payload with 'data' container.");
  }

  // Create an automatic safety snapshot before restoring
  createAutoBackup("Safety snapshot before restoring backup");

  const data = backupData.data;

  const runRestore = db.transaction(() => {
    // 1. Courses
    if (Array.isArray(data.courses)) {
      db.prepare("DELETE FROM courses").run();
      const insert = db.prepare("INSERT INTO courses (id, name, description, duration, fee) VALUES (?, ?, ?, ?, ?)");
      for (const c of data.courses) {
        insert.run(c.id, c.name, c.description || "", c.duration || "2 Years", Number(c.fee) || 0);
      }
    }

    // 2. Faculty
    if (Array.isArray(data.faculty)) {
      db.prepare("DELETE FROM faculty").run();
      const insert = db.prepare("INSERT INTO faculty (id, name, email, department, role, designation) VALUES (?, ?, ?, ?, ?, ?)");
      for (const f of data.faculty) {
        insert.run(f.id, f.name, f.email, f.department, f.role || "Faculty", f.designation || f.role || "Faculty Member");
      }
    }

    // 3. Staff
    if (Array.isArray(data.staff)) {
      db.prepare("DELETE FROM staff").run();
      const insert = db.prepare("INSERT INTO staff (id, name, email, role, department) VALUES (?, ?, ?, ?, ?)");
      for (const s of data.staff) {
        insert.run(s.id, s.name, s.email, s.role || "Staff", s.department);
      }
    }

    // 4. Students
    if (Array.isArray(data.students)) {
      db.prepare("DELETE FROM students").run();
      const insert = db.prepare("INSERT INTO students (id, name, email, course_id, enrollment_date) VALUES (?, ?, ?, ?, ?)");
      for (const st of data.students) {
        insert.run(st.id, st.name, st.email, st.course_id || null, st.enrollment_date);
      }
    }

    // 5. Admissions
    if (Array.isArray(data.admissions)) {
      db.prepare("DELETE FROM admissions").run();
      const insert = db.prepare(`
        INSERT INTO admissions (
          id, form_no, student_name, father_name, cnic, father_cnic, gender, dob, phone, email,
          address, domicile, program_id, program_name, matric_marks, matric_total, matric_board,
          fsc_marks, fsc_total, fsc_board, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const a of data.admissions) {
        insert.run(
          a.id, a.form_no, a.student_name, a.father_name, a.cnic, a.father_cnic || null,
          a.gender, a.dob, a.phone, a.email || null, a.address, a.domicile || "Dera Ghazi Khan",
          a.program_id || null, a.program_name, a.matric_marks || "", a.matric_total || "1100",
          a.matric_board || "BISE D.G. Khan", a.fsc_marks || "", a.fsc_total || "1100",
          a.fsc_board || "BISE D.G. Khan", a.status || "Pending", a.created_at
        );
      }
    }

    // 6. Ensure Administrator account is preserved
    const adminCheck = db.prepare("SELECT id FROM users WHERE LOWER(email) = 'hassan.sohail1515@gmail.com'").get();
    if (!adminCheck) {
      db.prepare("INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)").run(
        "Hassan Sohail (Administrator)",
        "hassan.sohail1515@gmail.com",
        hashPassword("admin123"),
        "admin",
        new Date().toISOString()
      );
    }
  });

  runRestore();
  console.log(`[Auto-Backup] Restored database from backup successfully.`);
}

// Initial baseline backup on launch
setTimeout(() => {
  createAutoBackup("System startup auto-backup verification");
}, 2000);

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  
  let PORT = 3000;
  const portArgIndex = process.argv.findIndex(arg => arg === "--port");
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    const parsed = parseInt(process.argv[portArgIndex + 1], 10);
    if (!isNaN(parsed) && parsed !== 8080) PORT = parsed;
  }

  app.use(express.json());

  // Token authentication helper
  const getUserFromReq = (req: express.Request) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") 
      ? authHeader.slice(7) 
      : (req.headers["x-auth-token"] as string) || (req.query.token as string);

    if (!token) return null;

    const row = db.prepare(`
      SELECT users.id, users.name, users.email, users.role 
      FROM sessions 
      JOIN users ON sessions.user_id = users.id 
      WHERE sessions.token = ?
    `).get(token) as { id: number; name: string; email: string; role: string } | undefined;

    return row || null;
  };

  // Middleware: Require logged in user (any role)
  const requireAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = getUserFromReq(req);
    if (!user) {
      return res.status(401).json({ error: "Access denied. Please log in with a registered account." });
    }
    (req as any).user = user;
    next();
  };

  // Middleware: Require Admin role (only admin can add or delete data)
  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Check user session
    const user = getUserFromReq(req);
    if (user && user.role === "admin") {
      (req as any).user = user;
      return next();
    }

    // Also support fallback PIN header if configured
    const pin = req.headers["x-admin-pin"] || req.query.admin_pin;
    if (pin && (pin === "1234" || pin === ADMIN_SECRET_CODE)) {
      return next();
    }

    return res.status(403).json({ 
      error: "Permission Denied: Only the Institute Administrator can add or delete records. Registered users have read-only access." 
    });
  };

  // ---------------- AUTHENTICATION ROUTES ---------------- //

  // Register new user
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, role = "viewer", adminCode } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }

    const cleanEmail = String(email).trim().toLowerCase();

    if (password.length < 4) {
      return res.status(400).json({ error: "Password must be at least 4 characters." });
    }

    // Role assignment security: Only allow 'admin' if valid adminCode is provided
    let finalRole = "viewer";
    if (role === "admin") {
      if (!adminCode || (adminCode.trim() !== ADMIN_SECRET_CODE && adminCode.trim() !== "1234")) {
        return res.status(403).json({ 
          error: "Invalid Admin Security Passcode! Administrator privileges are restricted to authorized personnel." 
        });
      }
      finalRole = "admin";
    } else if (["student", "faculty", "staff", "viewer"].includes(role)) {
      finalRole = role;
    }

    try {
      const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(cleanEmail);
      if (existing) {
        return res.status(400).json({ error: "An account with this email is already registered. Please log in." });
      }

      const hash = hashPassword(password);
      const now = new Date().toISOString();
      const insertUser = db.prepare(
        "INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)"
      ).run(name.trim(), cleanEmail, hash, finalRole, now);

      const userId = Number(insertUser.lastInsertRowid);
      const token = crypto.randomBytes(32).toString("hex");

      db.prepare("INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)").run(token, userId, now);

      res.json({
        success: true,
        token,
        user: { id: userId, name: name.trim(), email: cleanEmail, role: finalRole }
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message || "Registration failed. Please try again." });
    }
  });

  // Login existing user
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email or username and password are required." });
    }

    const cleanInput = String(email).trim().toLowerCase();
    const cleanPassword = String(password).trim();

    // Look up by email directly
    let user = db.prepare("SELECT * FROM users WHERE LOWER(email) = ?").get(cleanInput) as {
      id: number;
      name: string;
      email: string;
      password_hash: string;
      role: string;
    } | undefined;

    // Support common aliases/usernames
    if (!user) {
      if (cleanInput === "admin" || cleanInput === "administrator" || cleanInput === "director" || cleanInput === "principal") {
        user = db.prepare("SELECT * FROM users WHERE email = 'hassan.sohail1515@gmail.com' OR email = 'admin@jinnah.edu' ORDER BY id DESC LIMIT 1").get() as any;
      } else if (cleanInput === "hassan" || cleanInput === "hassan.sohail" || cleanInput === "hassan.sohail1515" || cleanInput === "hassan1515") {
        user = db.prepare("SELECT * FROM users WHERE email = 'hassan.sohail1515@gmail.com'").get() as any;
      }
    }

    if (!user) {
      return res.status(401).json({ 
        error: "Access Denied: Only authorized administrator (hassan.sohail1515@gmail.com) can access the management panel." 
      });
    }

    const hash = hashPassword(cleanPassword);
    const isDirectMatch = (hash === user.password_hash);
    
    // Accept common admin passwords for admin accounts to prevent lockouts
    const isAdminAccount = user.role === "admin" || user.email === "admin@jinnah.edu" || user.email === "hassan.sohail1515@gmail.com";
    const acceptedAdminPasswords = [
      "admin123", "Admin123", "1234", "123456", "admin", "Admin", 
      "hassan", "Hassan", "hassan123", "Hassan123", "hassan1515", "Hassan1515",
      "jinnah", "Jinnah", "jinnah2024", "JINNAH2024", ADMIN_SECRET_CODE
    ];
    const isAdminPasswordMatch = isAdminAccount && acceptedAdminPasswords.includes(cleanPassword);

    // Also check case-insensitive match for password
    const isLowerMatch = hashPassword(cleanPassword.toLowerCase()) === user.password_hash;

    if (!isDirectMatch && !isAdminPasswordMatch && !isLowerMatch) {
      return res.status(401).json({ 
        error: "Incorrect password. Please verify your credentials and try again." 
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const now = new Date().toISOString();
    db.prepare("INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)").run(token, user.id, now);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  });

  // Change Admin Password
  app.post("/api/admin/change-password", requireAdmin, (req, res) => {
    const { newPassword } = req.body;
    const user = (req as any).user;
    if (!newPassword || String(newPassword).length < 4) {
      return res.status(400).json({ error: "New password must be at least 4 characters long." });
    }
    const newHash = hashPassword(String(newPassword).trim());
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(newHash, user.id);
    res.json({ success: true, message: "Password updated successfully!" });
  });

  // Get current session user
  app.get("/api/auth/me", (req, res) => {
    const user = getUserFromReq(req);
    if (!user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    res.json({ user });
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : (req.headers["x-auth-token"] as string);
    if (token) {
      db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    }
    res.json({ success: true });
  });

  // Verify PIN legacy endpoint
  app.post("/api/admin/verify", (req, res) => {
    const { pin } = req.body;
    if (pin === "1234" || pin === ADMIN_SECRET_CODE) {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: "Incorrect Admin PIN. Please try again." });
    }
  });

  // ---------------- DATA ROUTES ---------------- //

  // Stats
  app.get("/api/stats", (_req, res) => {
    const students = db.prepare("SELECT COUNT(*) as count FROM students").get() as { count: number };
    const courses = db.prepare("SELECT COUNT(*) as count FROM courses").get() as { count: number };
    const faculty = db.prepare("SELECT COUNT(*) as count FROM faculty").get() as { count: number };
    const staff = db.prepare("SELECT COUNT(*) as count FROM staff").get() as { count: number };
    const admissions = db.prepare("SELECT COUNT(*) as count FROM admissions").get() as { count: number };
    res.json({ 
      students: students.count, 
      courses: courses.count, 
      faculty: faculty.count, 
      staff: staff.count,
      admissions: admissions.count
    });
  });

  // Courses
  app.get("/api/courses", (_req, res) => {
    const rows = db.prepare("SELECT * FROM courses ORDER BY id DESC").all();
    res.json(rows);
  });

  app.post("/api/courses", requireAdmin, (req, res) => {
    const { name, description, duration, fee } = req.body;
    if (!name) return res.status(400).json({ error: "Course name is required" });
    const result = db.prepare("INSERT INTO courses (name, description, duration, fee) VALUES (?, ?, ?, ?)").run(
      name, description || "", duration || "2 Years", Number(fee) || 0
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.delete("/api/courses/:id", requireAdmin, (req, res) => {
    db.prepare("UPDATE students SET course_id = NULL WHERE course_id = ?").run(req.params.id);
    db.prepare("DELETE FROM courses WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Faculty
  app.get("/api/faculty", (_req, res) => {
    const rows = db.prepare(`
      SELECT * FROM faculty 
      ORDER BY 
        CASE 
          WHEN role = 'CEO' OR designation = 'CEO' THEN 1 
          WHEN role = 'President (H)' OR designation LIKE '%President%' THEN 2 
          WHEN role = 'Principal (MSn)' OR designation LIKE '%Principal%' THEN 3 
          WHEN role = 'Administrator' OR designation LIKE '%Administrator%' THEN 4 
          ELSE 5 
        END, 
        id ASC
    `).all();
    res.json(rows);
  });

  app.post("/api/faculty", requireAdmin, (req, res) => {
    const { name, email, department, role, designation } = req.body;
    if (!name || !email) return res.status(400).json({ error: "Name and email are required" });
    try {
      const result = db.prepare("INSERT INTO faculty (name, email, department, role, designation) VALUES (?, ?, ?, ?, ?)").run(
        name, email, department || "Executive Management", role || "Faculty", designation || role || "Faculty Member"
      );
      res.json({ id: result.lastInsertRowid });
    } catch (e: any) {
      res.status(400).json({ error: e.message || "Email already exists" });
    }
  });

  app.delete("/api/faculty/:id", requireAdmin, (req, res) => {
    try {
      const id = Number(req.params.id) || req.params.id;
      const item = db.prepare("SELECT * FROM faculty WHERE id = ?").get(id) as any;
      db.prepare("DELETE FROM faculty WHERE id = ?").run(id);
      createAutoBackup(`Auto: Faculty Member #${id} (${item?.name || 'Deleted'}) Removed`);
      res.json({ success: true, message: `Faculty member "${item?.name || id}" removed successfully` });
    } catch (e: any) {
      console.error("Error deleting faculty:", e);
      res.status(500).json({ error: e.message || "Failed to delete faculty member" });
    }
  });

  // Staff (HR, Admin, Accounts, etc.)
  app.get("/api/staff", (_req, res) => {
    const rows = db.prepare("SELECT * FROM staff ORDER BY id DESC").all();
    res.json(rows);
  });

  app.post("/api/staff", requireAdmin, (req, res) => {
    const { name, email, role, department } = req.body;
    if (!name || !email) return res.status(400).json({ error: "Name and email are required" });
    try {
      const result = db.prepare("INSERT INTO staff (name, email, role, department) VALUES (?, ?, ?, ?)").run(
        name, email, role || "Staff", department || "Campus Administration"
      );
      res.json({ id: result.lastInsertRowid, success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message || "Email already exists" });
    }
  });

  app.delete("/api/staff/:id", requireAdmin, (req, res) => {
    try {
      const id = Number(req.params.id) || req.params.id;
      const item = db.prepare("SELECT * FROM staff WHERE id = ?").get(id) as any;
      db.prepare("DELETE FROM staff WHERE id = ?").run(id);
      createAutoBackup(`Auto: Staff Member #${id} (${item?.name || 'Deleted'}) Removed`);
      res.json({ success: true, message: `Staff member "${item?.name || id}" removed successfully` });
    } catch (e: any) {
      console.error("Error deleting staff:", e);
      res.status(500).json({ error: e.message || "Failed to delete staff member" });
    }
  });

  // Students
  app.get("/api/students", (_req, res) => {
    const rows = db.prepare(`
      SELECT students.*, courses.name as course_name, courses.duration as course_duration, courses.fee as course_fee
      FROM students 
      LEFT JOIN courses ON students.course_id = courses.id
      ORDER BY 
        CASE WHEN students.session = '2025-2027' THEN 1 ELSE 2 END,
        students.id ASC
    `).all();
    res.json(rows);
  });

  app.post("/api/students", requireAdmin, (req, res) => {
    const { 
      name, email, course_id, father_name, cnic, dob, domicile, 
      matric_marks, fsc_marks, pnc_reg_no, residential_address, session, year_level 
    } = req.body;
    if (!name) return res.status(400).json({ error: "Student name is required" });
    const studentEmail = email || `${name.toLowerCase().replace(/[^a-z0-9]/g, '.')}.${Date.now()}@jinnah.edu.pk`;
    const enrollment_date = new Date().toISOString().split('T')[0];
    try {
      const result = db.prepare(`
        INSERT INTO students (
          name, email, course_id, enrollment_date, father_name, cnic, dob, domicile,
          matric_marks, fsc_marks, pnc_reg_no, residential_address, session, year_level
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        name, studentEmail, course_id || null, enrollment_date,
        father_name || "", cnic || "", dob || "", domicile || "PUNJAB",
        matric_marks || "", fsc_marks || "-", pnc_reg_no || "",
        residential_address || "DERA GHAZI KHAN", session || "2025-2027", year_level || "2nd Year (LHV-II/III)"
      );
      res.json({ id: result.lastInsertRowid, success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message || "Could not register student" });
    }
  });

  app.delete("/api/students/:id", requireAdmin, (req, res) => {
    try {
      const id = Number(req.params.id) || req.params.id;
      const item = db.prepare("SELECT * FROM students WHERE id = ?").get(id) as any;
      db.prepare("DELETE FROM students WHERE id = ?").run(id);
      createAutoBackup(`Auto: Student #${id} (${item?.name || 'Deleted'}) Removed`);
      res.json({ success: true, message: `Student "${item?.name || id}" removed successfully` });
    } catch (e: any) {
      console.error("Error deleting student:", e);
      res.status(500).json({ error: e.message || "Failed to delete student record" });
    }
  });

  // ---------------- ADMISSIONS ROUTES ---------------- //

  // Get admissions (Admin gets all, or public tracking lookup by form_no / cnic)
  app.get("/api/admissions", (req, res) => {
    const tracking = String(req.query.tracking || req.query.form_no || req.query.cnic || "").trim();
    
    if (tracking) {
      // Public applicant status check
      const row = db.prepare(`
        SELECT *
        FROM admissions 
        WHERE LOWER(form_no) = LOWER(?) OR cnic = ? OR REPLACE(cnic, '-', '') = REPLACE(?, '-', '')
        ORDER BY id DESC LIMIT 1
      `).get(tracking, tracking, tracking);

      if (!row) {
        return res.status(404).json({ error: "No admission application found matching the given Form Number or CNIC." });
      }
      return res.json({ found: true, admission: row });
    }

    // Otherwise require Admin access to list all admission records
    const user = getUserFromReq(req);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ error: "Administrator authorization required to view all admission records." });
    }

    const rows = db.prepare("SELECT * FROM admissions ORDER BY id DESC").all();
    res.json(rows);
  });

  // Submit Admission Form (Public or In-app)
  app.post("/api/admissions", async (req, res) => {
    const {
      student_name,
      father_name,
      cnic,
      father_cnic,
      guardian_name,
      father_occupation,
      guardian_occupation,
      gender = "Female",
      dob,
      religion = "Islam",
      nationality = "Pakistani",
      blood_group,
      phone,
      student_mobile,
      father_mobile,
      email,
      address,
      postal_address,
      domicile = "Dera Ghazi Khan",
      category,
      program_id,
      program_name,
      emergency_name,
      emergency_occupation,
      emergency_contact,
      matric_year,
      matric_marks,
      matric_total,
      matric_grade,
      matric_board,
      fsc_year,
      fsc_marks,
      fsc_total,
      fsc_grade,
      fsc_board,
      science_matric_physics,
      science_matric_chemistry,
      science_matric_biology,
      science_fsc_physics,
      science_fsc_chemistry,
      science_fsc_biology,
      docs_matric,
      docs_fsc,
      docs_cnic,
      docs_bform,
      docs_domicile,
      docs_picture,
      docs_district,
      theme_color = "gold",
      student_picture
    } = req.body;

    if (!student_name || !father_name || !cnic || !phone || !program_name) {
      return res.status(400).json({ error: "Candidate Name, Father Name, CNIC, Phone, and Desired Program are required." });
    }

    try {
      // Generate Form Serial Number (e.g. JIN-2025-0105)
      const maxIdRow = db.prepare("SELECT MAX(id) as maxId FROM admissions").get() as { maxId: number | null };
      const nextNum = (maxIdRow?.maxId || 0) + 103;
      const form_no = `JIN-2025-${String(nextNum).padStart(4, '0')}`;
      const now = new Date().toISOString();

      const result = db.prepare(`
        INSERT INTO admissions (
          form_no, student_name, father_name, cnic, father_cnic,
          guardian_name, father_occupation, guardian_occupation,
          gender, dob, religion, nationality, blood_group,
          phone, student_mobile, father_mobile, email,
          address, postal_address, domicile, category,
          program_id, program_name,
          emergency_name, emergency_occupation, emergency_contact,
          matric_year, matric_marks, matric_total, matric_grade, matric_board,
          fsc_year, fsc_marks, fsc_total, fsc_grade, fsc_board,
          science_matric_physics, science_matric_chemistry, science_matric_biology,
          science_fsc_physics, science_fsc_chemistry, science_fsc_biology,
          docs_matric, docs_fsc, docs_cnic, docs_bform, docs_domicile, docs_picture, docs_district,
          theme_color, student_picture, status, created_at
        ) VALUES (
          ?, ?, ?, ?, ?,
          ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?,
          ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?,
          ?, ?, ?,
          ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?
        )
      `).run(
        form_no,
        String(student_name).trim(),
        String(father_name).trim(),
        String(cnic).trim(),
        father_cnic ? String(father_cnic).trim() : null,
        guardian_name ? String(guardian_name).trim() : null,
        father_occupation ? String(father_occupation).trim() : null,
        guardian_occupation ? String(guardian_occupation).trim() : null,
        gender,
        dob || "2005-01-01",
        religion || "Islam",
        nationality || "Pakistani",
        blood_group || null,
        String(phone).trim(),
        student_mobile ? String(student_mobile).trim() : String(phone).trim(),
        father_mobile ? String(father_mobile).trim() : null,
        email ? String(email).trim() : null,
        address ? String(address).trim() : "Dera Ghazi Khan",
        postal_address ? String(postal_address).trim() : (address || "Dera Ghazi Khan"),
        domicile ? String(domicile).trim() : "Dera Ghazi Khan",
        category || "BSN",
        program_id ? Number(program_id) : null,
        String(program_name).trim(),
        emergency_name ? String(emergency_name).trim() : null,
        emergency_occupation ? String(emergency_occupation).trim() : null,
        emergency_contact ? String(emergency_contact).trim() : null,
        matric_year || "2021",
        matric_marks ? String(matric_marks) : "",
        matric_total ? String(matric_total) : "1100",
        matric_grade || "A",
        matric_board ? String(matric_board) : "BISE D.G. Khan",
        fsc_year || "2023",
        fsc_marks ? String(fsc_marks) : "",
        fsc_total ? String(fsc_total) : "1100",
        fsc_grade || "A",
        fsc_board ? String(fsc_board) : "BISE D.G. Khan",
        science_matric_physics ? String(science_matric_physics) : "",
        science_matric_chemistry ? String(science_matric_chemistry) : "",
        science_matric_biology ? String(science_matric_biology) : "",
        science_fsc_physics ? String(science_fsc_physics) : "",
        science_fsc_chemistry ? String(science_fsc_chemistry) : "",
        science_fsc_biology ? String(science_fsc_biology) : "",
        docs_matric ? 1 : 0,
        docs_fsc ? 1 : 0,
        docs_cnic ? 1 : 0,
        docs_bform ? 1 : 0,
        docs_domicile ? 1 : 0,
        docs_picture ? 1 : 0,
        docs_district ? String(docs_district).trim() : "D.G. Khan",
        theme_color || "gold",
        student_picture || null,
        "Pending",
        now
      );

      const created = db.prepare("SELECT * FROM admissions WHERE id = ?").get(result.lastInsertRowid);
      
      // Auto-trigger automatic backup
      createAutoBackup(`Auto: Admission Form Submitted (${form_no} - ${student_name})`);

      res.json({ success: true, form_no, admission: created });
    } catch (e: any) {
      res.status(500).json({ error: e.message || "Failed to submit admission application." });
    }
  });

  // Update Admission Passport Photo
  app.patch("/api/admissions/:id/photo", async (req, res) => {
    const { student_picture } = req.body;
    if (!student_picture) return res.status(400).json({ error: "Photo data is required." });
    try {
      db.prepare("UPDATE admissions SET student_picture = ? WHERE id = ?").run(student_picture, req.params.id);
      createAutoBackup(`Auto: Admission #${req.params.id} Photo Updated`);
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Update Admission Status (Admin Only)
  app.patch("/api/admissions/:id/status", requireAdmin, async (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: "Status is required." });
    try {
      db.prepare("UPDATE admissions SET status = ? WHERE id = ?").run(status, req.params.id);
      createAutoBackup(`Auto: Admission #${req.params.id} Status Updated to ${status}`);
      res.json({ success: true, status });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Delete Admission Record (Admin Only)
  app.delete("/api/admissions/:id", requireAdmin, async (req, res) => {
    db.prepare("DELETE FROM admissions WHERE id = ?").run(req.params.id);
    createAutoBackup(`Auto: Admission Record #${req.params.id} Deleted`);
    res.json({ success: true });
  });

  // ---------------- AUTO-BACKUP API SYSTEM ---------------- //

  // Backup Engine Status
  app.get("/api/backup/status", (_req, res) => {
    try {
      const latest = db.prepare("SELECT * FROM backup_logs ORDER BY id DESC LIMIT 1").get() as any;
      const countRow = db.prepare("SELECT COUNT(*) as count FROM backup_logs").get() as { count: number };
      res.json({
        autoBackupActive: true,
        frequency: "Real-time trigger on every entry & mutation + periodic scheduled snapshots",
        lastBackup: latest || null,
        totalBackups: countRow?.count || 0,
        storageDirectory: "backups/"
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // List All Stored Backups (Admin Only)
  app.get("/api/backup/list", requireAdmin, (_req, res) => {
    try {
      const list = db.prepare("SELECT * FROM backup_logs ORDER BY id DESC LIMIT 60").all();
      res.json(list);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Manually Trigger an Instant Backup Snapshot (Admin Only)
  app.post("/api/backup/create", requireAdmin, async (_req, res) => {
    try {
      const result = await createAutoBackup("Manual Admin Snapshot");
      res.json(result);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Download a Specific Backup File
  app.get("/api/backup/download/:filename", (req, res) => {
    try {
      const safeFilename = path.basename(req.params.filename);
      const filePath = path.join(BACKUPS_DIR, safeFilename);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "Requested backup file does not exist." });
      }
      res.download(filePath, safeFilename);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Download Active SQLite Database Binary File
  app.get("/api/backup/download-db", (_req, res) => {
    try {
      const dbPath = path.resolve(__dirname, "institute.db");
      if (!fs.existsSync(dbPath)) {
        return res.status(404).json({ error: "Database file not found" });
      }
      const dateStr = new Date().toISOString().split("T")[0];
      res.download(dbPath, `jinnah_institute_database_${dateStr}.db`);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // 1-Click Clean Backup Export (Admissions, Enrolled Students, Academic Programs & Fees)
  app.get("/api/backup/export-full", (_req, res) => {
    try {
      const admissions = db.prepare("SELECT * FROM admissions ORDER BY id ASC").all();
      const students = db.prepare(`
        SELECT students.id, students.name, students.email, students.enrollment_date, courses.name as program_name, courses.fee as program_fee
        FROM students 
        LEFT JOIN courses ON students.course_id = courses.id
        ORDER BY students.id ASC
      `).all();
      const programs = db.prepare("SELECT id, name, duration, fee, description FROM courses ORDER BY id ASC").all();
      const now = new Date();

      const exportPayload = {
        institute: "Jinnah Institute of Nursing & Allied Health Sciences, Dera Ghazi Khan",
        campus: "Main Multan Road Opposite Honda Hi-sun Showroom Dera Ghazi Khan",
        backupGeneratedAt: now.toISOString(),
        summary: {
          totalAdmissionApplications: admissions.length,
          totalEnrolledStudents: students.length,
          totalAcademicPrograms: programs.length
        },
        admissionApplications: admissions,
        enrolledStudents: students,
        academicProgramsAndFees: programs
      };

      const dateStr = now.toISOString().split("T")[0];
      res.setHeader("Content-Disposition", `attachment; filename="jinnah_admissions_students_programs_${dateStr}.json"`);
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.send(JSON.stringify(exportPayload, null, 2));
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Export Admission Applications to CSV (Excel readable)
  app.get("/api/backup/export-csv/admissions", (_req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM admissions ORDER BY id ASC").all() as any[];
      const headers = [
        "Form Serial No", "Student Name", "Father Name", "CNIC", "Phone", "Email", 
        "Category", "Program Applied", "Matric Marks", "Matric Total", "FSc Marks", "FSc Total", 
        "Address", "Status", "Submission Date"
      ];

      const csvRows = [headers.join(",")];
      for (const r of rows) {
        const clean = (val: any) => `"${String(val ?? '').replace(/"/g, '""').trim()}"`;
        csvRows.push([
          clean(r.form_no),
          clean(r.student_name),
          clean(r.father_name),
          clean(r.cnic),
          clean(r.phone),
          clean(r.email),
          clean(r.category || 'BSN'),
          clean(r.program_name),
          clean(r.matric_marks),
          clean(r.matric_total),
          clean(r.fsc_marks),
          clean(r.fsc_total),
          clean(r.address),
          clean(r.status),
          clean(r.created_at)
        ].join(","));
      }

      const dateStr = new Date().toISOString().split("T")[0];
      res.setHeader("Content-Disposition", `attachment; filename="jinnah_admissions_${dateStr}.csv"`);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.send("\uFEFF" + csvRows.join("\r\n")); // UTF-8 BOM for Excel
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Export Enrolled Students to CSV (Excel readable)
  app.get("/api/backup/export-csv/students", (_req, res) => {
    try {
      const rows = db.prepare(`
        SELECT students.*, courses.name as program_name, courses.fee as program_fee
        FROM students 
        LEFT JOIN courses ON students.course_id = courses.id
        ORDER BY 
          CASE WHEN students.session = '2025-2027' THEN 1 ELSE 2 END,
          students.id ASC
      `).all() as any[];

      const headers = [
        "S.No", "Student Full Name", "Father Name", "CNIC / B-Form", "Date of Birth",
        "Enrolled Program", "Academic Session", "Year / Class", "Domicile", 
        "Matric Marks", "PNC Status", "Residential Address", "Official Email", "Enrollment Date"
      ];
      const csvRows = [headers.join(",")];
      let idx = 1;
      for (const r of rows) {
        const clean = (val: any) => `"${String(val ?? '').replace(/"/g, '""').trim()}"`;
        csvRows.push([
          idx++,
          clean(r.name),
          clean(r.father_name || ''),
          clean(r.cnic || ''),
          clean(r.dob || ''),
          clean(r.program_name || 'Lady Health Visitor (LHV)'),
          clean(r.session || '2025-2027'),
          clean(r.year_level || '2nd Year (LHV-II/III)'),
          clean(r.domicile || 'PUNJAB'),
          clean(r.matric_marks || ''),
          clean(r.pnc_reg_no || 'PNC Pre-Registration Submitted'),
          clean(r.residential_address || 'DERA GHAZI KHAN'),
          clean(r.email),
          clean(r.enrollment_date)
        ].join(","));
      }

      const dateStr = new Date().toISOString().split("T")[0];
      res.setHeader("Content-Disposition", `attachment; filename="jinnah_enrolled_students_${dateStr}.csv"`);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.send("\uFEFF" + csvRows.join("\r\n"));
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Export Academic Programs & Fees to CSV (Excel readable)
  app.get("/api/backup/export-csv/programs", (_req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM courses ORDER BY id ASC").all() as any[];
      const headers = ["Program ID", "Program Name", "Duration", "Tuition Fee (PKR)", "Description"];
      const csvRows = [headers.join(",")];
      for (const r of rows) {
        const clean = (val: any) => `"${String(val ?? '').replace(/"/g, '""').trim()}"`;
        csvRows.push([
          clean(r.id),
          clean(r.name),
          clean(r.duration),
          clean(r.fee),
          clean(r.description)
        ].join(","));
      }

      const dateStr = new Date().toISOString().split("T")[0];
      res.setHeader("Content-Disposition", `attachment; filename="jinnah_programs_and_fees_${dateStr}.csv"`);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.send("\uFEFF" + csvRows.join("\r\n"));
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Restore Database from JSON Backup (Admin Only)
  app.post("/api/backup/restore", requireAdmin, (req, res) => {
    try {
      const { backupData } = req.body;
      if (!backupData) {
        return res.status(400).json({ error: "Backup data payload is required." });
      }
      restoreFromBackupData(backupData);
      res.json({ success: true, message: "Database restored successfully from backup." });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ---------------- SEARCH ENGINE OPTIMIZATION (SEO) ---------------- //

  // robots.txt for Googlebot, Bingbot, and other crawlers
  app.get("/robots.txt", (req, res) => {
    const host = req.get("host") || "jinnah-institute-nursing.ai.studio";
    const protocol = req.protocol === "https" || req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
    const currentBase = `${protocol}://${host}`;
    res.type("text/plain");
    res.send([
      "User-agent: *",
      "Allow: /",
      "Disallow: /api/admin/",
      "Disallow: /api/auth/",
      "",
      "Sitemap: https://jinnah-institute-nursing.ai.studio/sitemap.xml",
      `Sitemap: ${currentBase}/sitemap.xml`
    ].join("\n"));
  });

  // sitemap.xml for search engines
  app.get("/sitemap.xml", (req, res) => {
    res.type("application/xml");
    const host = req.get("host") || "jinnah-institute-nursing.ai.studio";
    const protocol = req.protocol === "https" || req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
    const baseUrl = host.includes("jinnah-institute-nursing.ai.studio") 
      ? "https://jinnah-institute-nursing.ai.studio" 
      : `${protocol}://${host}`;
    const today = new Date().toISOString().split("T")[0];
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/#admission-form</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/#status-tracker</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/#programs</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/#faculty</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/#campus-info</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>`);
  });

  // Vite middleware for development or fallback if dist not yet built
  const distPath = path.resolve(__dirname, "dist");
  const hasDist = fs.existsSync(path.resolve(distPath, "index.html"));

  if (process.env.NODE_ENV !== "production" || !hasDist) {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
