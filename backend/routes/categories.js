import { Router } from "express";
import db from "../db.js";
import { requireSuperAdmin } from "../middleware/auth.js";
import { logActivity } from "../utils/activity.js";

const router = Router();

router.get("/", (req, res) => {
  const rows = db.prepare(`
    SELECT c.name AS name, c.icon AS icon, COUNT(p.id) AS count
    FROM categories c
    LEFT JOIN products p ON p.category = c.name AND p.deleted_at IS NULL
    WHERE c.deleted_at IS NULL
    GROUP BY c.name, c.icon
    ORDER BY c.name
  `).all();
  res.json(rows);
});

// Category management is a Super Admin-only decision — it reshapes the whole catalogue.
router.post("/", requireSuperAdmin, (req, res) => {
  const { name, icon } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: "Category name is required." });
  const exists = db.prepare("SELECT 1 FROM categories WHERE name = ? AND deleted_at IS NULL").get(name);
  if (exists) return res.status(409).json({ error: "This category already exists." });
  db.prepare("INSERT INTO categories (name, icon) VALUES (?, ?)").run(name.trim(), icon || "🌱");
  logActivity(req.admin, "category.create", "category", name.trim());
  res.status(201).json({ name: name.trim(), icon: icon || "🌱" });
});

router.put("/:name", requireSuperAdmin, (req, res) => {
  const oldName = req.params.name;
  const { newName } = req.body || {};
  const exists = db.prepare("SELECT 1 FROM categories WHERE name = ? AND deleted_at IS NULL").get(oldName);
  if (!exists) return res.status(404).json({ error: "Category not found." });
  if (!newName || !newName.trim()) return res.status(400).json({ error: "New category name is required." });

  const tx = db.transaction(() => {
    db.prepare("UPDATE categories SET name = ? WHERE name = ?").run(newName.trim(), oldName);
    db.prepare("UPDATE products SET category = ? WHERE category = ?").run(newName.trim(), oldName);
  });
  tx();
  logActivity(req.admin, "category.rename", "category", newName.trim(), { from: oldName });
  res.json({ name: newName.trim() });
});

// Soft delete — moves the category to the Recycle Bin instead of erasing it.
router.delete("/:name", requireSuperAdmin, (req, res) => {
  const name = req.params.name;
  const existing = db.prepare("SELECT 1 FROM categories WHERE name = ? AND deleted_at IS NULL").get(name);
  if (!existing) return res.status(404).json({ error: "Category not found." });
  const inUse = db.prepare("SELECT COUNT(*) AS c FROM products WHERE category = ? AND deleted_at IS NULL").get(name).c;
  if (inUse > 0) {
    return res.status(409).json({ error: `${inUse} seed(s) still use this category. Reassign them first.` });
  }
  db.prepare("UPDATE categories SET deleted_at = ?, deleted_by = ? WHERE name = ?").run(Date.now(), req.admin.id, name);
  logActivity(req.admin, "category.delete", "category", name);
  res.json({ deleted: true });
});

export default router;
