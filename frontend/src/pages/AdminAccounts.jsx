import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const BLANK = { name: "", email: "", password: "", role: "staff_admin" };

export default function AdminAccounts() {
  const { token, admin } = useAuth();
  const toast = useToast();
  const [accounts, setAccounts] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [creating, setCreating] = useState(false);

  function load() {
    api.getAdminAccounts(token).then(setAccounts).catch(() => setAccounts([]));
  }
  useEffect(load, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast("Enter a name and email", "err");
      return;
    }
    if (form.password.length < 6) {
      toast("Password must be at least 6 characters", "err");
      return;
    }
    setCreating(true);
    try {
      await api.createAdminAccount(form, token);
      toast(`${form.role === "super_admin" ? "Super Admin" : "Staff Admin"} account created`);
      setForm(BLANK);
      load();
    } catch (err) {
      toast(err.message || "Could not create account", "err");
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(acc) {
    if (acc.id === admin?.id) {
      toast("You can't deactivate your own account", "err");
      return;
    }
    try {
      await api.setAdminAccountStatus(acc.id, !acc.active, token);
      toast(acc.active ? "Account deactivated" : "Account activated");
      load();
    } catch (err) {
      toast(err.message || "Could not update account", "err");
    }
  }

  return (
    <>
      <div style={{ marginBottom: 18 }}><span className="eyebrow">Admin</span><h3>Admin Accounts</h3></div>

      <div className="panel">
        <h4 style={{ marginBottom: 14 }}>Create New Admin Account</h4>
        <form onSubmit={handleCreate}>
          <div className="field-row">
            <div className="field">
              <label>Full Name</label>
              <input className="input" placeholder="e.g. Priya Sharma" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="field">
              <label>Email</label>
              <input className="input" type="email" placeholder="you@harinathseeds.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Password</label>
              <input className="input" type="password" placeholder="At least 6 characters" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            </div>
            <div className="field">
              <label>Role</label>
              <select className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                <option value="staff_admin">Staff Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
          </div>
          <motion.button className="btn btn-primary" whileTap={{ scale: 0.97 }} type="submit" disabled={creating}>
            {creating ? "Creating…" : "+ Create Account"}
          </motion.button>
        </form>
      </div>

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Created By</th><th>Actions</th></tr></thead>
          <tbody>
            {accounts === null ? (
              <tr><td colSpan={6}><div className="empty-state">Loading…</div></td></tr>
            ) : accounts.length === 0 ? (
              <tr><td colSpan={6}><div className="empty-state">No admin accounts yet.</div></td></tr>
            ) : (
              <AnimatePresence initial={false}>
                {accounts.map(a => (
                  <motion.tr key={a.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <td><b>{a.name}</b>{a.id === admin?.id && <span className="small-note"> (you)</span>}</td>
                    <td>{a.email}</td>
                    <td>{a.role === "super_admin" ? "👑 Super Admin" : "🧑‍💼 Staff Admin"}</td>
                    <td>{a.active ? <span className="badge delivered">Active</span> : <span className="badge cancelled">Inactive</span>}</td>
                    <td>{a.createdByName || "—"}</td>
                    <td className="row-actions">
                      <button className="btn btn-outline btn-sm" disabled={a.id === admin?.id} onClick={() => toggleActive(a)}>
                        {a.active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
