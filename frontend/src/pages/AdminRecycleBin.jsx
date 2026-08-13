import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const TYPE_LABEL = { product: "🌾 Product", category: "🏷️ Category", offer: "🎁 Offer" };

export default function AdminRecycleBin() {
  const { token, isSuperAdmin } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [busyKey, setBusyKey] = useState(null);

  function load() {
    api.getRecycleBin(token).then(setItems).catch(() => setItems([]));
  }
  useEffect(load, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  async function restore(item) {
    const key = `${item.type}:${item.id}`;
    setBusyKey(key);
    try {
      await api.restoreFromBin(item.type, item.id, token);
      toast(`${item.label} restored`);
      load();
    } catch (err) {
      toast(err.message || "Could not restore item", "err");
    } finally {
      setBusyKey(null);
    }
  }

  async function purge(item) {
    if (!confirm(`Permanently delete "${item.label}"? This cannot be undone.`)) return;
    const key = `${item.type}:${item.id}`;
    setBusyKey(key);
    try {
      await api.purgeFromBin(item.type, item.id, token);
      toast(`${item.label} permanently deleted`);
      load();
    } catch (err) {
      toast(err.message || "Could not permanently delete item", "err");
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <>
      <div style={{ marginBottom: 18 }}>
        <span className="eyebrow">Admin</span>
        <h3>Recycle Bin</h3>
        <p className="small-note">
          {isSuperAdmin ? "Deleted products, categories and offers from every admin." : "Items you've deleted yourself. Ask a Super Admin about items deleted by others."}
        </p>
      </div>

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>Type</th><th>Name</th><th>Deleted By</th><th>Deleted At</th><th>Actions</th></tr></thead>
          <tbody>
            {items === null ? (
              <tr><td colSpan={5}><div className="empty-state">Loading…</div></td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={5}><div className="empty-state">Recycle bin is empty.</div></td></tr>
            ) : (
              <AnimatePresence initial={false}>
                {items.map(item => {
                  const key = `${item.type}:${item.id}`;
                  return (
                    <motion.tr key={key} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                      <td>{TYPE_LABEL[item.type] || item.type}</td>
                      <td><b>{item.label}</b> <span className="small-note mono">{item.id}</span></td>
                      <td>{item.deletedByName}</td>
                      <td className="mono">{new Date(item.deletedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                      <td className="row-actions">
                        <button className="btn btn-outline btn-sm" disabled={busyKey === key} onClick={() => restore(item)}>Restore</button>
                        {isSuperAdmin && (
                          <button className="btn btn-danger btn-sm" disabled={busyKey === key} onClick={() => purge(item)}>Delete Forever</button>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
