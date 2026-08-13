import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { rupee, lowStock, outOfStock, catIcon, imageSrc } from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";
import { gridItem } from "../motion/variants.js";

export default function ProductCard({ product, categories }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const low = lowStock(product);
  const out = outOfStock(product);

  return (
    <motion.div
      className="packet"
      variants={gridItem}
      whileHover={{ y: -6, boxShadow: "var(--shadow-m)" }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <div
        className="packet-band"
        style={product.imageUrl ? undefined : { background: "linear-gradient(135deg, var(--leaf-600), var(--leaf-800))" }}
        onClick={() => navigate(`/product/${product.id}`)}
      >
        {product.imageUrl && (
          <img src={imageSrc(product.imageUrl)} alt={product.name} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        )}
        {out ? (
          <span className="packet-badge low">Out of stock</span>
        ) : low ? (
          <motion.span
            className="packet-badge low"
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            Only {product.stock} left
          </motion.span>
        ) : product.badge ? (
          <span className="packet-badge">{product.badge}</span>
        ) : null}
        {!product.imageUrl && catIcon(product.category, categories)}
      </div>
      <div className="packet-body">
        <span className="packet-cat">{product.category}</span>
        <span className="packet-name" onClick={() => navigate(`/product/${product.id}`)}>{product.name}</span>
        <span className="packet-variety">{product.variety} · {product.packQty}{product.packUnit}</span>
        <div className="packet-meta">
          <span className="packet-price">{rupee(product.price)} <span>/ pack</span></span>
        </div>
        <span className={`stock-line ${out ? "out" : low ? "low" : ""}`}>
          {out ? "Currently unavailable" : low ? `${product.stock} packs left` : "In stock"}
        </span>
      </div>
      <div className="packet-actions">
        <motion.button className="btn btn-outline" whileTap={{ scale: 0.95 }} onClick={() => navigate(`/product/${product.id}`)}>Details</motion.button>
        <motion.button
          className="btn btn-primary"
          disabled={out}
          whileTap={out ? {} : { scale: 0.95 }}
          whileHover={out ? {} : { scale: 1.03 }}
          onClick={() => addToCart(product, 1)}
        >
          Add to Cart
        </motion.button>
      </div>
    </motion.div>
  );
}
