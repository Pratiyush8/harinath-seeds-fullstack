import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

function actionLabel(action) {
  return action.replace(/[._]/g, " ");
}

export default function AdminActivity() {
  const { token, isSuperAdmin } = useAuth();
  const [logs, setLogs] = useState(null);
  const [adminFilter, setAdminFilter] = useState("All");

  useEffect(() => {
    api.getActivityLog(token).then(setLogs).catch(() => setLogs([]));
  }, [token]);

  const admins = logs ? ["All", ...new Set(logs.map(l => l.adminName))] : ["All"];
  const filtered = logs && adminFilter !== "All" ? logs.filter(l => l.adminName === adminFilter) : logs;

  return (
    <>
      <div style={{ marginBottom: 18 }}>
        <span className="eyebrow">Admin</span>
        <h3>Activity History</h3>
        <p className="small-note">
          {isSuperAdmin ? "Showing activity for every admin account." : "Showing your own activity only."}
        </p>
      </div>

      {isSuperAdmin && logs && logs.length > 0 && (
        <div className="toolbar">
          <select className="input" style={{ maxWidth: 240 }} value={adminFilter} onChange={e => setAdminFilter(e.target.value)}>
            {admins.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
      )}

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>When</th><th>Admin</th><th>Role</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
          <tbody>
            {filtered === null ? (
              <tr><td colSpan={6}><div className="empty-state">Loading…</div></td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6}><div className="empty-state">No activity recorded yet.</div></td></tr>
            ) : filtered.map((l, i) => (
              <motion.tr key={l.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: Math.min(i, 10) * 0.03 }}>
                <td className="mono" style={{ whiteSpace: "nowrap" }}>{new Date(l.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                <td>{l.adminName}</td>
                <td>{l.adminRole === "super_admin" ? "Super Admin" : "Staff Admin"}</td>
                <td style={{ textTransform: "capitalize" }}>{actionLabel(l.action)}</td>
                <td className="mono">{l.targetType ? `${l.targetType}${l.targetId ? " · " + l.targetId : ""}` : "—"}</td>
                <td className="small-note">{l.details ? JSON.stringify(l.details) : "—"}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
