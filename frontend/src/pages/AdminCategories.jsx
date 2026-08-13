import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { api, catIcon } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useCategories } from "../context/CategoriesContext.jsx";

export default function AdminCategories() {
  const { token } = useAuth();
  const toast = useToast();
  const { categories, reload } = useCategories();
  const [newCat, setNewCat] = useState("");
  const [counts, setCounts] = useState({});

  useEffect(() => {
    api.getProducts().then(list => {
      const c = {};
      list.forEach(p => { c[p.category] = (c[p.category] || 0) + 1; });
      setCounts(c);
    });
  }, []);

  async function addCategory(e) {
    e.preventDefault();
    if (!newCat.trim()) return;
    try {
      await api.createCategory({ name: newCat.trim() }, token);
      setNewCat("");
      toast("Category added");
      reload();
    } catch (err) {
      toast(err.message || "Could not add category", "err");
    }
  }

  async function rename(name) {
    const newName = prompt("Rename category:", name);
    if (!newName || newName === name) return;
    try {
      await api.renameCategory(name, newName, token);
      toast("Category renamed");
      reload();
    } catch (err) {
      toast(err.message || "Could not rename category", "err");
    }
  }

  async function remove(name) {
    if (!confirm(`Delete category "${name}"?`)) return;
    try {
      await api.deleteCategory(name, token);
      toast("Category deleted");
      reload();
    } catch (err) {
      toast(err.message || "Could not delete category", "err");
    }
  }

  return (
    <>
      <div style={{ marginBottom: 18 }}><span className="eyebrow">Taxonomy</span><h3>Manage Categories</h3></div>
      <div className="panel">
        <form style={{ display: "flex", gap: 10, marginBottom: 18 }} onSubmit={addCategory}>
          <input className="input" style={{ flex: 1 }} placeholder="New category name, e.g. Spice Seeds" value={newCat} onChange={e => setNewCat(e.target.value)} />
          <button className="btn btn-primary" type="submit">+ Add Category</button>
        </form>
        <table className="data">
          <thead><tr><th>Category</th><th>Seeds Listed</th><th>Actions</th></tr></thead>
          <tbody>
            <AnimatePresence initial={false}>
              {categories.map(c => (
                <motion.tr
                  key={c.name}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <td>{catIcon(c.name, categories)} {c.name}</td>
                  <td>{counts[c.name] || 0}</td>
                  <td className="row-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => rename(c.name)}>Rename</button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(c.name)}>Delete</button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </>
  );
}
