import jwt from "jsonwebtoken";
import "dotenv/config";
import db from "../db.js";

const JWT_SECRET = process.env.JWT_SECRET || "change-this-to-a-long-random-string";

// Re-checks the admin account is still active on every request, so deactivating
// an account locks it out immediately rather than waiting for the token to expire.
function loadActiveAdmin(id) {
  const row = db.prepare("SELECT id, active FROM admins WHERE id = ?").get(id);
  return row && row.active ? row : null;
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: "Admin authentication required." });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.role !== "admin") throw new Error("Not an admin token");
    if (!loadActiveAdmin(payload.id)) {
      return res.status(401).json({ error: "This admin account is no longer active." });
    }
    req.admin = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired admin session. Please log in again." });
  }
}

export function requireSuperAdmin(req, res, next) {
  requireAdmin(req, res, (err) => {
    if (err) return next(err);
    if (req.admin.adminRole !== "super_admin") {
      return res.status(403).json({ error: "Only a Super Admin can do this." });
    }
    next();
  });
}

export function optionalAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      if (payload.role === "admin" && loadActiveAdmin(payload.id)) req.admin = payload;
    } catch (err) {
      /* ignore invalid token, treat as anonymous */
    }
  }
  next();
}

export function requireCustomer(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: "Please log in to continue." });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.role !== "customer") throw new Error("Not a customer token");
    req.customer = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired session. Please log in again." });
  }
}

export function optionalCustomer(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      if (payload.role === "customer") req.customer = payload;
    } catch (err) {
      /* ignore invalid token, treat as anonymous */
    }
  }
  next();
}

export { JWT_SECRET };
