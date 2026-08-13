import { useState } from "react";
import { motion } from "motion/react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { overlayVariants, modalVariants } from "../motion/variants.js";

const BLANK = { name: "", variety: "", category: "", badge: "", packQty: 50, packUnit: "g", price: 0, stock: 0, sowingSeason: "", germination: 80, description: "" };

export default function ProductModal({ product, categories, onClose, onSaved }) {
  const isNew = !product;
  const { token } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState(() => product ? {
    name: product.name, variety: product.variety, category: product.category, badge: product.badge || "",
    packQty: product.packQty, packUnit: product.packUnit, price: product.price, stock: product.stock,
    sowingSeason: product.sowingSeason || "", germination: product.germination, description: product.description || ""
  } : { ...BLANK, category: categories[0]?.name || "" });
  const [saving, setSaving] = useState(false);

  function update(field, value) { setForm(f => ({ ...f, [field]: value })); }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.variety.trim() || form.price < 0 || form.stock < 0) {
      toast("Please fill in all required fields correctly", "err");
      return;
    }
    setSaving(true);
    try {
      if (isNew) {
        await api.createProduct(form, token);
        toast("New seed added to inventory");
      } else {
        await api.updateProduct(product.id, form, token);
        toast("Seed entry updated");
      }
      onSaved();
    } catch (err) {
      toast(err.message || "Could not save seed entry", "err");
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      className="modal-overlay"
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div className="modal" variants={modalVariants} initial="hidden" animate="visible" exit="exit">
        <div className="modal-head">
          <h3 style={{ fontSize: 19 }}>{isNew ? "Add New Seed Entry" : "Edit Seed Entry"}</h3>
          <motion.button className="close-x" whileTap={{ scale: 0.9 }} onClick={onClose}>×</motion.button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="field-row">
              <div className="field"><label>Seed Name</label><input className="input" required value={form.name} onChange={e => update("name", e.target.value)} /></div>
              <div className="field"><label>Variety</label><input className="input" required value={form.variety} onChange={e => update("variety", e.target.value)} /></div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Category</label>
                <select className="input" value={form.category} onChange={e => update("category", e.target.value)}>
                  {categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Badge (optional)</label>
                <select className="input" value={form.badge} onChange={e => update("badge", e.target.value)}>
                  <option value="">None</option>
                  <option value="Bestseller">Bestseller</option>
                  <option value="New">New</option>
                  <option value="Organic">Organic</option>
                </select>
              </div>
            </div>
            <div className="field-row">
              <div className="field"><label>Pack Quantity</label><input className="input" type="number" min="1" required value={form.packQty} onChange={e => update("packQty", Number(e.target.value))} /></div>
              <div className="field">
                <label>Unit</label>
                <select className="input" value={form.packUnit} onChange={e => update("packUnit", e.target.value)}>
                  <option value="g">grams (g)</option>
                  <option value="kg">kilograms (kg)</option>
                  <option value="pcs">pieces (pcs)</option>
                </select>
              </div>
            </div>
            <div className="field-row">
              <div className="field"><label>Price (₹ per pack)</label><input className="input" type="number" min="0" required value={form.price} onChange={e => update("price", Number(e.target.value))} /></div>
              <div className="field"><label>Stock (packs available)</label><input className="input" type="number" min="0" required value={form.stock} onChange={e => update("stock", Number(e.target.value))} /></div>
            </div>
            <div className="field-row">
              <div className="field"><label>Sowing Season</label><input className="input" placeholder="e.g. Jun–Jul" value={form.sowingSeason} onChange={e => update("sowingSeason", e.target.value)} /></div>
              <div className="field"><label>Germination Rate (%)</label><input className="input" type="number" min="0" max="100" value={form.germination} onChange={e => update("germination", Number(e.target.value))} /></div>
            </div>
            <div className="field"><label>Description</label><textarea className="input" rows={3} value={form.description} onChange={e => update("description", e.target.value)} /></div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <motion.button type="submit" className="btn btn-primary" whileTap={{ scale: 0.96 }} disabled={saving}>{saving ? "Saving…" : isNew ? "Add Seed" : "Save Changes"}</motion.button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
