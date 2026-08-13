import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { api, catIcon } from "../api/client.js";
import { useCategories } from "../context/CategoriesContext.jsx";
import ProductCard from "../components/ProductCard.jsx";
import Reveal from "../components/Reveal.jsx";
import { gridContainer, staggerContainer, fadeUp, EASE } from "../motion/variants.js";
import logo from "../assets/logo.png";

const heroStagger = staggerContainer(0.1, 0.05);

export default function Home() {
  const [products, setProducts] = useState(null);
  const { categories } = useCategories();
  const navigate = useNavigate();

  useEffect(() => {
    api.getProducts({ sort: "newest" }).then(setProducts).catch(() => setProducts([]));
  }, []);

  const bestsellers = (products || []).filter(p => p.badge === "Bestseller").slice(0, 4);
  const featured = bestsellers.length ? bestsellers : (products || []).slice(0, 4);

  return (
    <>
      <section className="hero">
        <motion.div className="wrap hero-inner" variants={heroStagger} initial="hidden" animate="show">
          <div className="hero-copy">
            <motion.span className="eyebrow" variants={fadeUp}>Seeds Delivered Across India</motion.span>
            <motion.h2 variants={fadeUp}>Every great harvest<br />starts with a good <em>seed</em>.</motion.h2>
            <motion.p className="lede" variants={fadeUp}>Harinath Seeds supplies farm-tested vegetable, flower, fruit, herb and grain seeds to home gardeners and farmers in every state — packed fresh, shipped fast, guaranteed to germinate.</motion.p>
            <motion.div className="hero-stats" variants={fadeUp}>
              <div><b>{products ? products.length : "—"}+</b><span>Seed Varieties</span></div>
              <div><b>28</b><span>States Served</span></div>
              <div><b>Patna, Bihar,Since 1998</b><span>Trusted Legacy</span></div>
            </motion.div>
            <motion.div className="hero-cta" variants={fadeUp}>
              <motion.button className="btn btn-primary" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate("/shop")}>Shop All Seeds</motion.button>
              <motion.button className="btn btn-outline" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate("/track")}>Track an Order</motion.button>
            </motion.div>
            <motion.p className="hero-tagline" variants={fadeUp}>"From Our Fields to Your Future"</motion.p>
          </div>
          <motion.div
            className="hero-logo-wrap"
            initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
          >
            <motion.img
              src={logo}
              alt="Harinath Seeds emblem"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>
        </motion.div>
      </section>

      <div className="cat-strip">
        <motion.div className="wrap" variants={staggerContainer(0.05)} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }}>
          {categories.map(c => (
            <motion.button key={c.name} className="chip" variants={fadeUp} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => navigate("/shop", { state: { category: c.name } })}>
              {catIcon(c.name, categories)} {c.name} <span className="chip-count">{c.count || 0}</span>
            </motion.button>
          ))}
        </motion.div>
      </div>

      <section className="section wrap">
        <div className="section-head">
          <h3>Bestsellers this season</h3>
          <button className="link-btn" onClick={() => navigate("/shop")}>View all seeds →</button>
        </div>
        {products === null ? (
          <p className="loading-page">Loading seeds…</p>
        ) : (
          <motion.div className="grid" variants={gridContainer} initial="hidden" animate="show">
            {featured.map(p => <ProductCard key={p.id} product={p} categories={categories} />)}
          </motion.div>
        )}
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <Reveal className="panel" style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h4 style={{ marginBottom: 6 }}>Selling seeds all over India 🇮🇳</h4>
            <p style={{ color: "var(--ink-600)", fontSize: 14.5, maxWidth: "60ch" }}>
              Free delivery on orders above ₹499. Cash on Delivery available nationwide, including remote regions with a small surcharge.
              Every packet lists germination rate and sowing season so you always know what you're planting.
            </p>
          </div>
          <motion.button className="btn btn-gold" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate("/shop")}>Start Shopping</motion.button>
        </Reveal>
      </section>
    </>
  );
}
