import { Router } from "express";
import { nanoid } from "nanoid";
import db from "../db.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

function offerToJSON(row) {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    discountPercent: row.discount_percent,
    active: !!row.active,
    createdAt: row.created_at
  };
}

// Public — active offers only, e.g. to show a promo strip on the storefront
router.get("/active", (req, res) => {
  const rows = db.prepare("SELECT * FROM offers WHERE active = 1 ORDER BY created_at DESC").all();
  res.json(rows.map(offerToJSON));
});

// Admin — full list
router.get("/", requireAdmin, (req, res) => {
  const rows = db.prepare("SELECT * FROM offers ORDER BY created_at DESC").all();
  res.json(rows.map(offerToJSON));
});

router.post("/", requireAdmin, (req, res) => {
  const { code, title, discountPercent } = req.body || {};
  if (!code || !code.trim()) return res.status(400).json({ error: "Offer code is required." });
  if (!title || !title.trim()) return res.status(400).json({ error: "Offer title is required." });
  const pct = Number(discountPercent);
  if (!Number.isFinite(pct) || pct <= 0 || pct > 90) return res.status(400).json({ error: "Discount must be between 1 and 90 percent." });

  const normalizedCode = code.trim().toUpperCase();
  const exists = db.prepare("SELECT 1 FROM offers WHERE code = ?").get(normalizedCode);
  if (exists) return res.status(409).json({ error: "An offer with this code already exists." });

  const row = {
    id: "OFR" + nanoid(8),
    code: normalizedCode,
    title: title.trim(),
    discount_percent: pct,
    active: 1,
    created_at: Date.now()
  };
  db.prepare(`
    INSERT INTO offers (id, code, title, discount_percent, active, created_at)
    VALUES (@id, @code, @title, @discount_percent, @active, @created_at)
  `).run(row);
  res.status(201).json(offerToJSON(row));
});

router.patch("/:id", requireAdmin, (req, res) => {
  const existing = db.prepare("SELECT * FROM offers WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Offer not found." });
  const b = req.body || {};
  const merged = {
    id: existing.id,
    code: existing.code,
    title: b.title != null ? String(b.title).trim() || existing.title : existing.title,
    discount_percent: b.discountPercent != null ? Number(b.discountPercent) : existing.discount_percent,
    active: b.active != null ? (b.active ? 1 : 0) : existing.active
  };
  db.prepare(`
    UPDATE offers SET title = @title, discount_percent = @discount_percent, active = @active WHERE id = @id
  `).run(merged);
  res.json(offerToJSON(db.prepare("SELECT * FROM offers WHERE id = ?").get(req.params.id)));
});

router.delete("/:id", requireAdmin, (req, res) => {
  const result = db.prepare("DELETE FROM offers WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Offer not found." });
  res.json({ deleted: true });
});

export default router;
