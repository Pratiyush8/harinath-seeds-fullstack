import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { api, catIcon } from "../api/client.js";
import { useCategories } from "../context/CategoriesContext.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { gridContainer } from "../motion/variants.js";

export default function Shop() {
  const location = useLocation();
  const { categories } = useCategories();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState(location.state?.category || "All");
  const [sort, setSort] = useState("newest");
  const [products, setProducts] = useState(null);

  useEffect(() => {
    setProducts(null);
    const params = { sort };
    if (category !== "All") params.category = category;
    if (q) params.q = q;
    const handle = setTimeout(() => {
      api.getProducts(params).then(setProducts).catch(() => setProducts([]));
    }, 250);
    return () => clearTimeout(handle);
  }, [q, category, sort]);

  return (
    <motion.section className="section wrap" style={{ paddingTop: 30 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div className="section-head">
        <div>
          <span className="eyebrow">Full Catalogue</span>
          <h3>Shop All Seeds</h3>
        </div>
      </div>
      <div className="toolbar">
        <div className="search-box">
          <input className="input" placeholder="Search seeds, e.g. Tomato, Marigold..." value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <select className="input" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name">Name: A–Z</option>
        </select>
      </div>
      <div className="cat-strip" style={{ padding: "0 0 18px" }}>
        <div className="wrap" style={{ padding: 0 }}>
          <motion.button whileTap={{ scale: 0.95 }} className={`chip ${category === "All" ? "active" : ""}`} onClick={() => setCategory("All")}>
            All <span className="chip-count">{categories.reduce((s, c) => s + (c.count || 0), 0)}</span>
          </motion.button>
          {categories.map(c => (
            <motion.button key={c.name} whileTap={{ scale: 0.95 }} className={`chip ${category === c.name ? "active" : ""}`} onClick={() => setCategory(c.name)}>
              {catIcon(c.name, categories)} {c.name} <span className="chip-count">{c.count || 0}</span>
            </motion.button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        {products === null ? (
          <motion.p key="loading" className="loading-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Loading seeds…</motion.p>
        ) : products.length === 0 ? (
          <motion.div key="empty" className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <h4>No seeds match your search</h4><p>Try a different keyword or category.</p>
          </motion.div>
        ) : (
          <motion.div key={`${category}-${sort}-${q}`} className="grid" variants={gridContainer} initial="hidden" animate="show" exit={{ opacity: 0 }}>
            {products.map(p => <ProductCard key={p.id} product={p} categories={categories} />)}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
