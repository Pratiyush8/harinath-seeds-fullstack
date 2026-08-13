import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import "dotenv/config";
import db from "../db.js";
import { JWT_SECRET, requireCustomer } from "../middleware/auth.js";
import { logActivity } from "../utils/activity.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9]{10}$/;

function customerToJSON(row) {
  return { id: row.id, name: row.name, email: row.email, phone: row.phone };
}

function issueCustomerToken(row) {
  const token = jwt.sign({ role: "customer", id: row.id, name: row.name, email: row.email }, JWT_SECRET, { expiresIn: "30d" });
  return { token, user: customerToJSON(row) };
}

function adminToJSON(row) {
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}

// Admin login — email + password against the admins table. The caller picks
// which portal they're signing into ("super_admin" or "staff_admin"); if the
// account's actual role doesn't match, we reject with a clear message instead
// of silently logging them into the wrong portal.
router.post("/admin-login", (req, res) => {
  const { email, password, role } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Please enter your email and password." });
  if (role && !["super_admin", "staff_admin"].includes(role)) {
    return res.status(400).json({ error: "Select Super Admin or Staff Admin to log in." });
  }

  const row = db.prepare("SELECT * FROM admins WHERE email = ?").get(email.trim().toLowerCase());
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }
  if (!row.active) {
    return res.status(401).json({ error: "This admin account has been deactivated. Contact your Super Admin." });
  }
  if (role && row.role !== role) {
    const actual = row.role === "super_admin" ? "Super Admin" : "Staff Admin";
    return res.status(403).json({ error: `This account is registered as ${actual}. Please switch tabs and log in there.` });
  }

  const payload = { role: "admin", adminRole: row.role, id: row.id, name: row.name, email: row.email };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "12h" });
  logActivity(payload, "admin.login", "admin", row.id);
  res.json({ token, expiresIn: "12h", user: adminToJSON(row) });
});

// Customer registration
router.post("/register", (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: "Please enter your name." });
  if (!email || !EMAIL_RE.test(email.trim())) return res.status(400).json({ error: "Please enter a valid email address." });
  if (phone && !PHONE_RE.test(phone)) return res.status(400).json({ error: "Enter a valid 10-digit phone number." });
  if (!password || password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters." });

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare("SELECT id FROM customers WHERE email = ?").get(normalizedEmail);
  if (existing) return res.status(409).json({ error: "An account with this email already exists. Please log in instead." });

  const row = {
    id: "CUS" + nanoid(10),
    name: name.trim(),
    email: normalizedEmail,
    phone: (phone || "").trim(),
    password_hash: bcrypt.hashSync(password, 10),
    created_at: Date.now()
  };
  db.prepare(`
    INSERT INTO customers (id, name, email, phone, password_hash, created_at)
    VALUES (@id, @name, @email, @phone, @password_hash, @created_at)
  `).run(row);

  res.status(201).json(issueCustomerToken(row));
});

// Customer login
router.post("/customer-login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Please enter your email and password." });

  const row = db.prepare("SELECT * FROM customers WHERE email = ?").get(email.trim().toLowerCase());
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }
  res.json(issueCustomerToken(row));
});

// Current logged-in customer's profile
router.get("/me", requireCustomer, (req, res) => {
  const row = db.prepare("SELECT * FROM customers WHERE id = ?").get(req.customer.id);
  if (!row) return res.status(404).json({ error: "Account not found." });
  res.json(customerToJSON(row));
});

export default router;
