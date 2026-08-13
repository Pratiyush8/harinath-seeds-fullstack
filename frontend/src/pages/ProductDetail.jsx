import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { api, rupee, catIcon, lowStock, outOfStock, imageSrc } from "../api/client.js";
import { useCategories } from "../context/CategoriesContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { gridContainer, EASE } from "../motion/variants.js";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { categories } = useCategories();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setProduct(null); setNotFound(false); setQty(1);
    api.getProduct(id).then(p => {
      setProduct(p);
      api.getProducts({ category: p.category }).then(list => {
        setRelated(list.filter(x => x.id !== p.id).slice(0, 4));
      });
    }).catch(() => setNotFound(true));
  }, [id]);

  if (notFound) {
    return (
      <section className="section wrap">
        <div className="empty-state">
          <h4>Seed not found</h4>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => navigate("/shop")}>Back to Shop</button>
        </div>
      </section>
    );
  }
  if (!product) return <p className="loading-page">Loading seed details…</p>;

  const low = lowStock(product);
  const out = outOfStock(product);

  return (
    <section className="section wrap" style={{ paddingTop: 26 }}>
      <button className="link-btn" style={{ marginBottom: 18 }} onClick={() => navigate("/shop")}>← Back to all seeds</button>
      <div className="pd-grid">
        <motion.div
          className="pd-visual"
          style={product.imageUrl ? undefined : { background: "linear-gradient(135deg, var(--leaf-600), var(--leaf-800))" }}
          initial={{ opacity: 0, x: -24, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {product.imageUrl ? (
            <img src={imageSrc(product.imageUrl)} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            catIcon(product.category, categories)
          )}
        </motion.div>
        <motion.div className="pd-info" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}>
          <span className="eyebrow">{product.category}</span>
          <h2>{product.name}</h2>
          <p className="variety">{product.variety} · SKU {product.id}</p>
          <div className="badge-list">
            {product.badge && <span className="packet-badge" style={{ position: "static" }}>{product.badge}</span>}
            {out ? (
              <span className="packet-badge low" style={{ position: "static" }}>Out of stock</span>
            ) : low ? (
              <span className="packet-badge low" style={{ position: "static" }}>Only {product.stock} left</span>
            ) : (
              <span className="packet-badge" style={{ position: "static", background: "var(--leaf-600)", color: "#fff" }}>In Stock</span>
            )}
          </div>
          <div className="pd-price-row">
            <span className="pd-price">{rupee(product.price)}</span>
            <span style={{ color: "var(--ink-600)" }}>per {product.packQty}{product.packUnit}</span>
          </div>
          <p className="pd-desc">{product.description}</p>
          <div className="pd-facts">
            {product.sowingSeason && <div className="pd-fact"><b>Sowing Season</b><span>{product.sowingSeason}</span></div>}
            {product.germination != null && product.germination !== "" && <div className="pd-fact"><b>Germination Rate</b><span>{product.germination}%</span></div>}
            <div className="pd-fact"><b>Quantity</b><span>{product.packQty}{product.packUnit}</span></div>
            <div className="pd-fact"><b>Availability</b><span>{out ? "Out of stock" : `${product.stock} in stock`}</span></div>
          </div>
          <div className="qty-row">
            <div className="qty-stepper">
              <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={qty}
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -8, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  style={{ display: "inline-block" }}
                >
                  {qty}
                </motion.span>
              </AnimatePresence>
              <button onClick={() => setQty(q => Math.min(product.stock || 99, q + 1))}>+</button>
            </div>
            <motion.button
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={out}
              whileHover={out ? {} : { scale: 1.02 }}
              whileTap={out ? {} : { scale: 0.97 }}
              onClick={() => addToCart(product, qty)}
            >
              Add to Cart
            </motion.button>
          </div>
          <p className="small-note">🚚 Ships all over India · Free delivery above ₹499 · COD available</p>
        </motion.div>
      </div>

      {related.length > 0 && (
        <>
          <div className="section-head" style={{ marginTop: 50 }}>
            <h3>More from {product.category}</h3>
          </div>
          <motion.div className="grid" variants={gridContainer} initial="hidden" animate="show">
            {related.map(p => <ProductCard key={p.id} product={p} categories={categories} />)}
          </motion.div>
        </>
      )}
    </section>
  );
}
