import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api, rupee } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useCategories } from "../context/CategoriesContext.jsx";

export default function AdminPricing() {
  const { token } = useAuth();
  const toast = useToast();
  const { categories } = useCategories();
  const [products, setProducts] = useState(null);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  function load() {
    const params = {};
    if (category !== "All") params.category = category;
    if (q) params.q = q;
    api.getProducts(params).then(list => {
      setProducts(list);
      setDrafts(Object.fromEntries(list.map(p => [p.id, p.price])));
    }).catch(() => setProducts([]));
  }
  useEffect(load, [q, category]); // eslint-disable-line react-hooks/exhaustive-deps

  async function savePrice(p) {
    const newPrice = Number(drafts[p.id]);
    if (!Number.isFinite(newPrice) || newPrice < 0) {
      toast("Enter a valid price", "err");
      return;
    }
    if (newPrice === p.price) return;
    setSavingId(p.id);
    try {
      await api.updateProduct(p.id, { price: newPrice }, token);
      toast(`${p.name} price updated to ${rupee(newPrice)}`);
      load();
    } catch (err) {
      toast(err.message || "Could not update price", "err");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <>
      <div style={{ marginBottom: 18 }}><span className="eyebrow">Products · Pricing</span><h3>Manage Pricing</h3></div>

      <div className="toolbar">
        <div className="search-box"><input className="input" placeholder="Search by name, variety, SKU..." value={q} onChange={e => setQ(e.target.value)} /></div>
        <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          {categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>SKU</th><th>Seed</th><th>Category</th><th>Current Price</th><th>New Price</th><th>Action</th></tr></thead>
          <tbody>
            {products === null ? (
              <tr><td colSpan={6}><div className="empty-state">Loading…</div></td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={6}><div className="empty-state">No seed entries match your filters.</div></td></tr>
            ) : products.map((p, i) => {
              const dirty = Number(drafts[p.id]) !== p.price;
              return (
                <motion.tr key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: Math.min(i, 10) * 0.03 }}>
                  <td className="mono">{p.id}</td>
                  <td><b>{p.name}</b><br /><span style={{ color: "var(--ink-600)", fontSize: 12 }}>{p.variety}</span></td>
                  <td>{p.category}</td>
                  <td className="mono">{rupee(p.price)}</td>
                  <td>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      style={{ width: 110 }}
                      value={drafts[p.id] ?? p.price}
                      onChange={e => setDrafts(d => ({ ...d, [p.id]: e.target.value }))}
                    />
                  </td>
                  <td>
                    <motion.button
                      className="btn btn-primary btn-sm"
                      whileTap={{ scale: 0.95 }}
                      disabled={!dirty || savingId === p.id}
                      onClick={() => savePrice(p)}
                    >
                      {savingId === p.id ? "Saving…" : "Save"}
                    </motion.button>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
