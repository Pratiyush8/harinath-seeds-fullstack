import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const BLANK = { code: "", title: "", discountPercent: 10 };

export default function AdminOffers() {
  const { token } = useAuth();
  const toast = useToast();
  const [offers, setOffers] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [creating, setCreating] = useState(false);

  function load() {
    api.getOffers(token).then(setOffers).catch(() => setOffers([]));
  }
  useEffect(load, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim()) {
      toast("Enter an offer code and title", "err");
      return;
    }
    setCreating(true);
    try {
      await api.createOffer(form, token);
      toast("Offer created");
      setForm(BLANK);
      load();
    } catch (err) {
      toast(err.message || "Could not create offer", "err");
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(offer) {
    try {
      await api.updateOffer(offer.id, { active: !offer.active }, token);
      load();
    } catch (err) {
      toast(err.message || "Could not update offer", "err");
    }
  }

  async function remove(offer) {
    if (!confirm(`Delete offer "${offer.code}"?`)) return;
    try {
      await api.deleteOffer(offer.id, token);
      toast("Offer deleted");
      load();
    } catch (err) {
      toast(err.message || "Could not delete offer", "err");
    }
  }

  return (
    <>
      <div style={{ marginBottom: 18 }}><span className="eyebrow">Orders · Offers</span><h3>Manage Offers</h3></div>

      <div className="panel">
        <h4 style={{ marginBottom: 14 }}>Create New Offer</h4>
        <form onSubmit={handleCreate}>
          <div className="field-row">
            <div className="field">
              <label>Offer Code</label>
              <input className="input" placeholder="e.g. MONSOON20" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} />
            </div>
            <div className="field">
              <label>Discount %</label>
              <input className="input" type="number" min="1" max="90" value={form.discountPercent} onChange={e => setForm(f => ({ ...f, discountPercent: e.target.value }))} />
            </div>
          </div>
          <div className="field">
            <label>Title</label>
            <input className="input" placeholder="e.g. Monsoon Sowing Sale — 20% off vegetable seeds" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <motion.button className="btn btn-primary" whileTap={{ scale: 0.97 }} type="submit" disabled={creating}>
            {creating ? "Creating…" : "+ Add Offer"}
          </motion.button>
        </form>
      </div>

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>Code</th><th>Title</th><th>Discount</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {offers === null ? (
              <tr><td colSpan={5}><div className="empty-state">Loading…</div></td></tr>
            ) : offers.length === 0 ? (
              <tr><td colSpan={5}><div className="empty-state">No offers yet — create one above.</div></td></tr>
            ) : (
              <AnimatePresence initial={false}>
                {offers.map(o => (
                  <motion.tr key={o.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <td className="mono">{o.code}</td>
                    <td>{o.title}</td>
                    <td className="mono">{o.discountPercent}%</td>
                    <td>{o.active ? <span className="badge delivered">Active</span> : <span className="badge cancelled">Inactive</span>}</td>
                    <td className="row-actions">
                      <button className="btn btn-outline btn-sm" onClick={() => toggleActive(o)}>{o.active ? "Deactivate" : "Activate"}</button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(o)}>Delete</button>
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
