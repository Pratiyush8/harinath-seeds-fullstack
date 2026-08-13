import { useRef, useState } from "react";
import { motion } from "motion/react";
import { api, imageSrc } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { overlayVariants, modalVariants } from "../motion/variants.js";

const BLANK = {
  name: "", variety: "", category: "", badge: "",
  packQty: 1, packUnit: "pcs", price: 0, stock: 0,
  sowingSeason: "", germination: "", description: ""
};

export default function ProductModal({ product, categories, onClose, onSaved }) {
  const isNew = !product;
  const { token } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState(() => product ? {
    name: product.name, variety: product.variety, category: product.category, badge: product.badge || "",
    packQty: product.packQty, packUnit: product.packUnit, price: product.price, stock: product.stock,
    sowingSeason: product.sowingSeason || "", germination: product.germination ?? "", description: product.description || ""
  } : { ...BLANK, category: categories[0]?.name || "" });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(product?.imageUrl ? imageSrc(product.imageUrl) : "");
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  function update(field, value) { setForm(f => ({ ...f, [field]: value })); }

  function handleImagePick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setRemoveExistingImage(false);
    setImagePreview(URL.createObjectURL(file));
  }

  function handleRemoveImage() {
    setImageFile(null);
    setImagePreview("");
    setRemoveExistingImage(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.variety.trim() || form.price < 0 || form.stock < 0) {
      toast("Please fill in all required fields correctly", "err");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v ?? ""));
      if (imageFile) fd.append("image", imageFile);
      if (removeExistingImage) fd.append("removeImage", "1");

      if (isNew) {
        await api.createProduct(fd, token);
        toast("New product added to inventory");
      } else {
        await api.updateProduct(product.id, fd, token);
        toast("Product entry updated");
      }
      onSaved();
    } catch (err) {
      toast(err.message || "Could not save product entry", "err");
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
          <h3 style={{ fontSize: 19 }}>{isNew ? "Add New Product" : "Edit Product"}</h3>
          <motion.button className="close-x" whileTap={{ scale: 0.9 }} onClick={onClose}>×</motion.button>
        </div>
        <div className="modal-body">
          <p className="small-note" style={{ marginBottom: 18 }}>Works for any agriculture product — seeds, tools, sprayers, fertilizers, and more.</p>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Product Photo (optional)</label>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div style={{
                  width: 84, height: 84, borderRadius: "var(--radius-m)", overflow: "hidden",
                  border: "1.5px dashed var(--paper-200)", display: "flex", alignItems: "center", justifyContent: "center",
                  background: "var(--paper-100)", flexShrink: 0
                }}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <span style={{ fontSize: 28, opacity: 0.4 }}>📷</span>
                  )}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleImagePick} />
                  {imagePreview && (
                    <button type="button" className="link-btn" style={{ textAlign: "left" }} onClick={handleRemoveImage}>Remove photo</button>
                  )}
                </div>
              </div>
            </div>

            <div className="field-row">
              <div className="field"><label>Product Name</label><input className="input" required value={form.name} onChange={e => update("name", e.target.value)} placeholder="e.g. Desi Tomato, Knapsack Sprayer" /></div>
              <div className="field"><label>Variety / Model</label><input className="input" required value={form.variety} onChange={e => update("variety", e.target.value)} placeholder="e.g. Pusa Ruby, 16L Manual" /></div>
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
              <div className="field"><label>Quantity</label><input className="input" type="number" min="1" required value={form.packQty} onChange={e => update("packQty", Number(e.target.value))} /></div>
              <div className="field">
                <label>Unit</label>
                <select className="input" value={form.packUnit} onChange={e => update("packUnit", e.target.value)}>
                  <option value="g">grams (g)</option>
                  <option value="kg">kilograms (kg)</option>
                  <option value="ml">millilitres (ml)</option>
                  <option value="L">litres (L)</option>
                  <option value="pcs">pieces (pcs)</option>
                  <option value="set">set</option>
                  <option value="bag">bag</option>
                </select>
              </div>
            </div>
            <div className="field-row">
              <div className="field"><label>Price (₹)</label><input className="input" type="number" min="0" required value={form.price} onChange={e => update("price", Number(e.target.value))} /></div>
              <div className="field"><label>Stock (units available)</label><input className="input" type="number" min="0" required value={form.stock} onChange={e => update("stock", Number(e.target.value))} /></div>
            </div>
            <div className="field"><label>Description</label><textarea className="input" rows={3} value={form.description} onChange={e => update("description", e.target.value)} /></div>

            <div className="divider" />
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "var(--ink-600)", marginBottom: 10, fontFamily: "'IBM Plex Mono',monospace" }}>
              SEED-SPECIFIC DETAILS <span style={{ fontWeight: 400, textTransform: "none" }}>(optional — leave blank for non-seed products)</span>
            </label>
            <div className="field-row">
              <div className="field"><label>Sowing Season</label><input className="input" placeholder="e.g. Jun–Jul" value={form.sowingSeason} onChange={e => update("sowingSeason", e.target.value)} /></div>
              <div className="field"><label>Germination Rate (%)</label><input className="input" type="number" min="0" max="100" value={form.germination} onChange={e => update("germination", e.target.value)} placeholder="Leave blank if not applicable" /></div>
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <motion.button type="submit" className="btn btn-primary" whileTap={{ scale: 0.96 }} disabled={saving}>{saving ? "Saving…" : isNew ? "Add Product" : "Save Changes"}</motion.button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
