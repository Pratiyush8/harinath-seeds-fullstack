import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import "dotenv/config";
import db from "../db.js";
import { JWT_SECRET, requireCustomer } from "../middleware/auth.js";

const router = Router();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "harinath@admin123";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9]{10}$/;

function customerToJSON(row) {
  return { id: row.id, name: row.name, email: row.email, phone: row.phone };
}

function issueCustomerToken(row) {
  const token = jwt.sign({ role: "customer", id: row.id, name: row.name, email: row.email }, JWT_SECRET, { expiresIn: "30d" });
  return { token, user: customerToJSON(row) };
}

// Admin login — single shared password
router.post("/login", (req, res) => {
  const { password } = req.body || {};
  if (!password || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Incorrect admin password." });
  }
  const token = jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "12h" });
  res.json({ token, expiresIn: "12h" });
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
