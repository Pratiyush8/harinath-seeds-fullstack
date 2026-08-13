import { Router } from "express";
import db from "../db.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", (req, res) => {
  const rows = db.prepare(`
    SELECT c.name AS name, c.icon AS icon, COUNT(p.id) AS count
    FROM categories c
    LEFT JOIN products p ON p.category = c.name
    GROUP BY c.name, c.icon
    ORDER BY c.name
  `).all();
  res.json(rows);
});

router.post("/", requireAdmin, (req, res) => {
  const { name, icon } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: "Category name is required." });
  const exists = db.prepare("SELECT 1 FROM categories WHERE name = ?").get(name);
  if (exists) return res.status(409).json({ error: "This category already exists." });
  db.prepare("INSERT INTO categories (name, icon) VALUES (?, ?)").run(name.trim(), icon || "🌱");
  res.status(201).json({ name: name.trim(), icon: icon || "🌱" });
});

router.put("/:name", requireAdmin, (req, res) => {
  const oldName = req.params.name;
  const { newName } = req.body || {};
  const exists = db.prepare("SELECT 1 FROM categories WHERE name = ?").get(oldName);
  if (!exists) return res.status(404).json({ error: "Category not found." });
  if (!newName || !newName.trim()) return res.status(400).json({ error: "New category name is required." });

  const tx = db.transaction(() => {
    db.prepare("UPDATE categories SET name = ? WHERE name = ?").run(newName.trim(), oldName);
    db.prepare("UPDATE products SET category = ? WHERE category = ?").run(newName.trim(), oldName);
  });
  tx();
  res.json({ name: newName.trim() });
});

router.delete("/:name", requireAdmin, (req, res) => {
  const name = req.params.name;
  const inUse = db.prepare("SELECT COUNT(*) AS c FROM products WHERE category = ?").get(name).c;
  if (inUse > 0) {
    return res.status(409).json({ error: `${inUse} seed(s) still use this category. Reassign them first.` });
  }
  const result = db.prepare("DELETE FROM categories WHERE name = ?").run(name);
  if (result.changes === 0) return res.status(404).json({ error: "Category not found." });
  res.json({ deleted: true });
});

export default router;
