import db from "../db.js";

// Records one entry in the admin activity trail. `admin` is req.admin (the JWT
// payload set by requireAdmin/requireSuperAdmin): { id, name, adminRole, ... }.
// Never throws — a logging failure should never break the request that triggered it.
export function logActivity(admin, action, targetType = null, targetId = null, details = null) {
  try {
    if (!admin) return;
    db.prepare(`
      INSERT INTO activity_logs (admin_id, admin_name, admin_role, action, target_type, target_id, details, created_at)
      VALUES (@admin_id, @admin_name, @admin_role, @action, @target_type, @target_id, @details, @created_at)
    `).run({
      admin_id: admin.id,
      admin_name: admin.name,
      admin_role: admin.adminRole,
      action,
      target_type: targetType,
      target_id: targetId != null ? String(targetId) : null,
      details: details != null ? JSON.stringify(details) : null,
      created_at: Date.now()
    });
  } catch (err) {
    console.error("Failed to record activity log:", err);
  }
}

export function activityRowToJSON(row) {
  let details = null;
  if (row.details) {
    try { details = JSON.parse(row.details); } catch { details = row.details; }
  }
  return {
    id: row.id,
    adminId: row.admin_id,
    adminName: row.admin_name,
    adminRole: row.admin_role,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    details,
    createdAt: row.created_at
  };
}
