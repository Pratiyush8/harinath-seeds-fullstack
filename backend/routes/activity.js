import { Router } from "express";
import db from "../db.js";
import { requireAdmin } from "../middleware/auth.js";
import { activityRowToJSON } from "../utils/activity.js";

const router = Router();

// Super Admins see every admin's activity; Staff Admins see only their own —
// this is the "history visibility" rule from the role split.
router.get("/", requireAdmin, (req, res) => {
  const scoped = req.admin.adminRole !== "super_admin";
  let sql = "SELECT * FROM activity_logs";
  const params = [];
  if (scoped) {
    sql += " WHERE admin_id = ?";
    params.push(req.admin.id);
  }
  sql += " ORDER BY created_at DESC LIMIT 300";
  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(activityRowToJSON));
});

export default router;
