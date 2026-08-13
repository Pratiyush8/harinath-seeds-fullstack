import { Router } from "express";
import db from "../db.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

// List registered customers with their order stats — admin only
router.get("/", requireAdmin, (req, res) => {
  const { q } = req.query;
  let sql = `
    SELECT c.id, c.name, c.email, c.phone, c.created_at AS createdAt,
      COUNT(o.id) AS orderCount, COALESCE(SUM(o.total), 0) AS totalSpent
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id
  `;
  const params = [];
  if (q) {
    sql += " WHERE (c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ?)";
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  sql += " GROUP BY c.id ORDER BY c.created_at DESC";
  const rows = db.prepare(sql).all(...params);
  res.json(rows);
});

export default router;
