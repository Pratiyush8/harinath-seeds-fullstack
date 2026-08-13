import { Router } from "express";
import path from "path";
import fs from "fs";
import db from "../db.js";
import { requireAdmin, requireSuperAdmin } from "../middleware/auth.js";
import { UPLOADS_DIR } from "../middleware/upload.js";
import { logActivity } from "../utils/activity.js";

const router = Router();

const TYPES = {
  product: { table: "products", idCol: "id", labelCol: "name" },
  category: { table: "categories", idCol: "name", labelCol: "name" },
  offer: { table: "offers", idCol: "id", labelCol: "title" }
};

function deleteImageFile(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith("/uploads/")) return;
  const filePath = path.join(UPLOADS_DIR, path.basename(imageUrl));
  fs.unlink(filePath, () => {});
}

function adminNameMap() {
  const rows = db.prepare("SELECT id, name FROM admins").all();
  const map = {};
  rows.forEach(r => { map[r.id] = r.name; });
  return map;
}

// List everything currently in the Recycle Bin. Staff Admins only see items
// they deleted themselves; Super Admins see everything, across all admins.
router.get("/", requireAdmin, (req, res) => {
  const names = adminNameMap();
  const scoped = req.admin.adminRole !== "super_admin";

  const items = [];
  for (const [type, cfg] of Object.entries(TYPES)) {
    let sql = `SELECT ${cfg.idCol} AS itemId, ${cfg.labelCol} AS label, deleted_at, deleted_by FROM ${cfg.table} WHERE deleted_at IS NOT NULL`;
    const params = [];
    if (scoped) {
      sql += " AND deleted_by = ?";
      params.push(req.admin.id);
    }
    const rows = db.prepare(sql).all(...params);
    rows.forEach(r => items.push({
      type,
      id: r.itemId,
      label: r.label,
      deletedAt: r.deleted_at,
      deletedBy: r.deleted_by,
      deletedByName: names[r.deleted_by] || "Unknown"
    }));
  }
  items.sort((a, b) => b.deletedAt - a.deletedAt);
  res.json(items);
});

// Restore an item back into active use. Staff Admins can only restore items
// they themselves deleted; Super Admins can restore anything.
router.post("/:type/:id/restore", requireAdmin, (req, res) => {
  const cfg = TYPES[req.params.type];
  if (!cfg) return res.status(400).json({ error: "Unknown item type." });

  const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE ${cfg.idCol} = ? AND deleted_at IS NOT NULL`).get(req.params.id);
  if (!row) return res.status(404).json({ error: "Item not found in the Recycle Bin." });
  if (req.admin.adminRole !== "super_admin" && row.deleted_by !== req.admin.id) {
    return res.status(403).json({ error: "You can only restore items you deleted yourself." });
  }

  db.prepare(`UPDATE ${cfg.table} SET deleted_at = NULL, deleted_by = NULL WHERE ${cfg.idCol} = ?`).run(req.params.id);
  logActivity(req.admin, `${req.params.type}.restore`, req.params.type, req.params.id, { label: row[cfg.labelCol] });
  res.json({ restored: true });
});

// Permanently erase an item — Super Admin only, irreversible.
router.delete("/:type/:id", requireSuperAdmin, (req, res) => {
  const cfg = TYPES[req.params.type];
  if (!cfg) return res.status(400).json({ error: "Unknown item type." });

  const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE ${cfg.idCol} = ? AND deleted_at IS NOT NULL`).get(req.params.id);
  if (!row) return res.status(404).json({ error: "Item not found in the Recycle Bin." });

  db.prepare(`DELETE FROM ${cfg.table} WHERE ${cfg.idCol} = ?`).run(req.params.id);
  if (req.params.type === "product") deleteImageFile(row.image_url);
  logActivity(req.admin, `${req.params.type}.purge`, req.params.type, req.params.id, { label: row[cfg.labelCol] });
  res.json({ deleted: true });
});

export default router;
