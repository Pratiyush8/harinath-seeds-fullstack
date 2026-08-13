import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api, lowStock, outOfStock } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useCategories } from "../context/CategoriesContext.jsx";

export default function AdminStock() {
  const { token } = useAuth();
  const toast = useToast();
  const { categories } = useCategories();
  const [products, setProducts] = useState(null);
  const [category, setCategory] = useState("All");
  const [savingId, setSavingId] = useState(null);

  function load() {
    const params = {};
    if (category !== "All") params.category = category;
    api.getProducts(params).then(setProducts).catch(() => setProducts([]));
  }
  useEffect(load, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  async function adjustStock(p, delta) {
    const newStock = Math.max(0, p.stock + delta);
    if (newStock === p.stock) return;
    setSavingId(p.id);
    try {
      await api.updateProduct(p.id, { stock: newStock }, token);
      setProducts(list => list.map(x => x.id === p.id ? { ...x, stock: newStock } : x));
    } catch (err) {
      toast(err.message || "Could not update stock", "err");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <>
      <div style={{ marginBottom: 18 }}><span className="eyebrow">Stock · Levels</span><h3>Manage Stock</h3></div>

      <div className="toolbar">
        <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          {categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>Seed</th><th>Category</th><th>Status</th><th>Stock Level</th></tr></thead>
          <tbody>
            {products === null ? (
              <tr><td colSpan={4}><div className="empty-state">Loading…</div></td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={4}><div className="empty-state">No seed entries found.</div></td></tr>
            ) : products.map((p, i) => {
              const low = lowStock(p), out = outOfStock(p);
              return (
                <motion.tr key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: Math.min(i, 10) * 0.03 }}>
                  <td><b>{p.name}</b><br /><span style={{ color: "var(--ink-600)", fontSize: 12 }}>{p.variety}</span></td>
                  <td>{p.category}</td>
                  <td>{out ? <span className="badge cancelled">Out of stock</span> : low ? <span className="badge pending">Low stock</span> : <span className="badge delivered">In stock</span>}</td>
                  <td>
                    <div className="qty-stepper">
                      <motion.button whileTap={{ scale: 0.9 }} disabled={savingId === p.id || p.stock <= 0} onClick={() => adjustStock(p, -1)}>−</motion.button>
                      <span className="mono">{p.stock}</span>
                      <motion.button whileTap={{ scale: 0.9 }} disabled={savingId === p.id} onClick={() => adjustStock(p, 1)}>+</motion.button>
                    </div>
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
