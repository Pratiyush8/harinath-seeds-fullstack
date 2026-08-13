import { Router } from "express";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import db from "../db.js";
import { requireSuperAdmin } from "../middleware/auth.js";
import { logActivity } from "../utils/activity.js";

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function adminToJSON(row, createdByName) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    active: !!row.active,
    createdAt: row.created_at,
    createdBy: row.created_by,
    createdByName: createdByName || null
  };
}

// Only a Super Admin manages admin accounts — creating either role, or
// activating/deactivating an existing one.
router.get("/", requireSuperAdmin, (req, res) => {
  const rows = db.prepare("SELECT * FROM admins ORDER BY created_at DESC").all();
  const names = {};
  rows.forEach(r => { names[r.id] = r.name; });
  res.json(rows.map(r => adminToJSON(r, r.created_by ? names[r.created_by] : null)));
});

router.post("/", requireSuperAdmin, (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: "Please enter a name." });
  if (!email || !EMAIL_RE.test(email.trim())) return res.status(400).json({ error: "Please enter a valid email address." });
  if (!password || password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters." });
  if (!["super_admin", "staff_admin"].includes(role)) return res.status(400).json({ error: "Role must be Super Admin or Staff Admin." });

  const normalizedEmail = email.trim().toLowerCase();
  const exists = db.prepare("SELECT 1 FROM admins WHERE email = ?").get(normalizedEmail);
  if (exists) return res.status(409).json({ error: "An admin account with this email already exists." });

  const row = {
    id: "ADM" + nanoid(10),
    name: name.trim(),
    email: normalizedEmail,
    password_hash: bcrypt.hashSync(password, 10),
    role,
    created_by: req.admin.id,
    active: 1,
    created_at: Date.now()
  };
  db.prepare(`
    INSERT INTO admins (id, name, email, password_hash, role, created_by, active, created_at)
    VALUES (@id, @name, @email, @password_hash, @role, @created_by, @active, @created_at)
  `).run(row);

  logActivity(req.admin, "admin.create_account", "admin", row.id, { email: row.email, role: row.role });
  res.status(201).json(adminToJSON(row, req.admin.name));
});

router.patch("/:id/status", requireSuperAdmin, (req, res) => {
  const { active } = req.body || {};
  if (typeof active !== "boolean") return res.status(400).json({ error: "active must be true or false." });

  const existing = db.prepare("SELECT * FROM admins WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Admin account not found." });

  if (!active) {
    if (existing.id === req.admin.id) {
      return res.status(400).json({ error: "You can't deactivate your own account." });
    }
    if (existing.role === "super_admin") {
      const otherActiveSupers = db.prepare(
        "SELECT COUNT(*) AS c FROM admins WHERE role = 'super_admin' AND active = 1 AND id != ?"
      ).get(existing.id).c;
      if (otherActiveSupers === 0) {
        return res.status(400).json({ error: "At least one active Super Admin must remain." });
      }
    }
  }

  db.prepare("UPDATE admins SET active = ? WHERE id = ?").run(active ? 1 : 0, req.params.id);
  logActivity(req.admin, active ? "admin.activate_account" : "admin.deactivate_account", "admin", existing.id, { email: existing.email });
  res.json(adminToJSON({ ...existing, active: active ? 1 : 0 }));
});

export default router;
