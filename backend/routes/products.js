import { Router } from "express";
import path from "path";
import fs from "fs";
import db from "../db.js";
import { requireAdmin } from "../middleware/auth.js";
import { productRowToJSON } from "../utils/helpers.js";
import { uploadProductImage, UPLOADS_DIR } from "../middleware/upload.js";
import { logActivity } from "../utils/activity.js";

const router = Router();

function deleteImageFile(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith("/uploads/")) return;
  const filePath = path.join(UPLOADS_DIR, path.basename(imageUrl));
  fs.unlink(filePath, () => {}); // best-effort, ignore errors
}

router.get("/", (req, res) => {
  const { q, category, sort } = req.query;
  let sql = "SELECT * FROM products WHERE deleted_at IS NULL";
  const params = [];

  if (category && category !== "All") {
    sql += " AND category = ?";
    params.push(category);
  }
  if (q) {
    sql += " AND (name LIKE ? OR variety LIKE ? OR id LIKE ?)";
    const like = `%${q}%`;
    params.push(like, like, like);
  }

  if (sort === "price-asc") sql += " ORDER BY price ASC";
  else if (sort === "price-desc") sql += " ORDER BY price DESC";
  else if (sort === "name") sql += " ORDER BY name ASC";
  else sql += " ORDER BY created_at DESC";

  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(productRowToJSON));
});

router.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM products WHERE id = ? AND deleted_at IS NULL").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Product not found." });
  res.json(productRowToJSON(row));
});

router.post("/", requireAdmin, (req, res) => {
  uploadProductImage(req, res, (uploadErr) => {
    if (uploadErr) return res.status(400).json({ error: uploadErr.message || "Could not upload image." });

    const b = req.body || {};
    if (!b.name || !b.variety || !b.category || b.price == null || b.stock == null) {
      return res.status(400).json({ error: "name, variety, category, price and stock are required." });
    }
    const catExists = db.prepare("SELECT 1 FROM categories WHERE name = ? AND deleted_at IS NULL").get(b.category);
    if (!catExists) return res.status(400).json({ error: "Unknown category." });

    const id = "HS" + (1000 + db.prepare("SELECT COUNT(*) AS c FROM products").get().c + Math.floor(Math.random() * 900));
    const row = {
      id,
      name: b.name.trim(),
      category: b.category,
      variety: b.variety.trim(),
      pack_qty: Number(b.packQty) || 1,
      pack_unit: b.packUnit || "pcs",
      price: Number(b.price),
      stock: Number(b.stock),
      sowing_season: b.sowingSeason || "",
      germination: b.germination !== undefined && b.germination !== "" ? Number(b.germination) : null,
      description: b.description || "",
      badge: b.badge || "",
      image_url: req.file ? `/uploads/${req.file.filename}` : "",
      created_at: Date.now()
    };
    db.prepare(`
      INSERT INTO products (id, name, category, variety, pack_qty, pack_unit, price, stock, sowing_season, germination, description, badge, image_url, created_at)
      VALUES (@id, @name, @category, @variety, @pack_qty, @pack_unit, @price, @stock, @sowing_season, @germination, @description, @badge, @image_url, @created_at)
    `).run(row);

    logActivity(req.admin, "product.create", "product", id, { name: row.name });
    res.status(201).json(productRowToJSON(row));
  });
});

router.put("/:id", requireAdmin, (req, res) => {
  uploadProductImage(req, res, (uploadErr) => {
    if (uploadErr) return res.status(400).json({ error: uploadErr.message || "Could not upload image." });

    const existing = db.prepare("SELECT * FROM products WHERE id = ? AND deleted_at IS NULL").get(req.params.id);
    if (!existing) return res.status(404).json({ error: "Product not found." });
    const b = req.body || {};

    // Price changes are a Super Admin-only decision — Staff Admins manage the
    // rest of the catalogue (stock, descriptions, images, etc.) freely.
    if (b.price != null && b.price !== "" && req.admin.adminRole !== "super_admin") {
      return res.status(403).json({ error: "Only a Super Admin can change prices." });
    }

    if (b.category) {
      const catExists = db.prepare("SELECT 1 FROM categories WHERE name = ? AND deleted_at IS NULL").get(b.category);
      if (!catExists) return res.status(400).json({ error: "Unknown category." });
    }

    let image_url = existing.image_url;
    if (req.file) {
      deleteImageFile(existing.image_url);
      image_url = `/uploads/${req.file.filename}`;
    } else if (b.removeImage === "1" || b.removeImage === true) {
      deleteImageFile(existing.image_url);
      image_url = "";
    }

    const merged = {
      name: b.name ?? existing.name,
      category: b.category ?? existing.category,
      variety: b.variety ?? existing.variety,
      pack_qty: b.packQty != null && b.packQty !== "" ? Number(b.packQty) : existing.pack_qty,
      pack_unit: b.packUnit ?? existing.pack_unit,
      price: b.price != null && b.price !== "" ? Number(b.price) : existing.price,
      stock: b.stock != null && b.stock !== "" ? Number(b.stock) : existing.stock,
      sowing_season: b.sowingSeason ?? existing.sowing_season,
      germination: b.germination !== undefined ? (b.germination === "" ? null : Number(b.germination)) : existing.germination,
      description: b.description ?? existing.description,
      badge: b.badge ?? existing.badge,
      image_url,
      id: existing.id
    };
    db.prepare(`
      UPDATE products SET name=@name, category=@category, variety=@variety, pack_qty=@pack_qty,
        pack_unit=@pack_unit, price=@price, stock=@stock, sowing_season=@sowing_season,
        germination=@germination, description=@description, badge=@badge, image_url=@image_url
      WHERE id=@id
    `).run(merged);

    logActivity(req.admin, "product.update", "product", existing.id, { name: merged.name });
    const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
    res.json(productRowToJSON(updated));
  });
});

// Soft delete — moves the product to the Recycle Bin instead of erasing it.
router.delete("/:id", requireAdmin, (req, res) => {
  const existing = db.prepare("SELECT * FROM products WHERE id = ? AND deleted_at IS NULL").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Product not found." });
  db.prepare("UPDATE products SET deleted_at = ?, deleted_by = ? WHERE id = ?").run(Date.now(), req.admin.id, req.params.id);
  logActivity(req.admin, "product.delete", "product", existing.id, { name: existing.name });
  res.json({ deleted: true });
});

export default router;
