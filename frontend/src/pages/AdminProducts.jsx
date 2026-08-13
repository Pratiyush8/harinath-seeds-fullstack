import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { api, rupee, lowStock, outOfStock, imageSrc, catIcon } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useCategories } from "../context/CategoriesContext.jsx";
import ProductModal from "../components/ProductModal.jsx";

export default function AdminProducts() {
  const { token } = useAuth();
  const toast = useToast();
  const { categories } = useCategories();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [editing, setEditing] = useState(null); // product object, or {} for new, or null
  const [modalOpen, setModalOpen] = useState(false);

  function load() {
    const params = {};
    if (category !== "All") params.category = category;
    if (q) params.q = q;
    api.getProducts(params).then(setProducts).catch(() => setProducts([]));
  }
  useEffect(load, [q, category]);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setEditing(null);
      setModalOpen(true);
      setSearchParams({});
    } else if (searchParams.get("edit")) {
      const id = searchParams.get("edit");
      api.getProduct(id).then(p => { setEditing(p); setModalOpen(true); }).catch(() => {});
      setSearchParams({});
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDelete(id) {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    try {
      await api.deleteProduct(id, token);
      toast("Product deleted");
      load();
    } catch (err) {
      toast(err.message || "Could not delete", "err");
    }
  }

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div><span className="eyebrow">Inventory</span><h3>Manage Products</h3></div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>+ Add New Product</button>
      </div>

      <div className="toolbar">
        <div className="search-box"><input className="input" placeholder="Search by name, variety, SKU..." value={q} onChange={e => setQ(e.target.value)} /></div>
        <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          {categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th></th><th>SKU</th><th>Product</th><th>Category</th><th>Qty</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {products === null ? (
              <tr><td colSpan={9}><div className="empty-state">Loading…</div></td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={9}><div className="empty-state">No products match your filters.</div></td></tr>
            ) : products.map((p, i) => {
              const low = lowStock(p), out = outOfStock(p);
              return (
                <motion.tr
                  key={p.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(i, 10) * 0.03 }}
                >
                  <td>
                    <div style={{ width: 36, height: 36, borderRadius: 8, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--leaf-100)", fontSize: 16 }}>
                      {p.imageUrl ? <img src={imageSrc(p.imageUrl)} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : catIcon(p.category, categories)}
                    </div>
                  </td>
                  <td className="mono">{p.id}</td>
                  <td><b>{p.name}</b><br /><span style={{ color: "var(--ink-600)", fontSize: 12 }}>{p.variety}</span></td>
                  <td>{p.category}</td>
                  <td className="mono">{p.packQty}{p.packUnit}</td>
                  <td className="mono">{rupee(p.price)}</td>
                  <td className="mono" style={out || low ? { color: "var(--rust-600)", fontWeight: 700 } : {}}>{p.stock}</td>
                  <td>{out ? <span className="badge cancelled">Out of stock</span> : low ? <span className="badge pending">Low stock</span> : <span className="badge delivered">In stock</span>}</td>
                  <td className="row-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => { setEditing(p); setModalOpen(true); }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <ProductModal
            key="product-modal"
            product={editing}
            categories={categories}
            onClose={() => setModalOpen(false)}
            onSaved={() => { setModalOpen(false); load(); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
