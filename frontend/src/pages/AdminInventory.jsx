import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api, rupee } from "../api/client.js";
import { staggerContainer, gridItem, fadeUp } from "../motion/variants.js";

export default function AdminInventory() {
  const [products, setProducts] = useState(null);

  useEffect(() => {
    api.getProducts().then(setProducts).catch(() => setProducts([]));
  }, []);

  if (!products) return <p className="loading-page">Loading inventory…</p>;

  const totalSKUs = products.length;
  const totalUnits = products.reduce((s, p) => s + p.stock, 0);
  const totalValue = products.reduce((s, p) => s + p.stock * p.price, 0);

  const byCategory = {};
  products.forEach(p => {
    const c = byCategory[p.category] || (byCategory[p.category] = { skus: 0, units: 0, value: 0 });
    c.skus += 1;
    c.units += p.stock;
    c.value += p.stock * p.price;
  });
  const rows = Object.entries(byCategory).sort((a, b) => b[1].value - a[1].value);

  return (
    <>
      <div style={{ marginBottom: 18 }}><span className="eyebrow">Stock · Inventory</span><h3>Inventory Valuation</h3></div>

      <motion.div className="stat-grid" variants={staggerContainer(0.06)} initial="hidden" animate="show">
        <motion.div className="stat-card" variants={gridItem}><b>{totalSKUs}</b><span>Seed Varieties</span></motion.div>
        <motion.div className="stat-card" variants={gridItem}><b>{totalUnits.toLocaleString("en-IN")}</b><span>Units in Stock</span></motion.div>
        <motion.div className="stat-card" variants={gridItem}><b>{rupee(totalValue)}</b><span>Total Inventory Value</span></motion.div>
      </motion.div>

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>Category</th><th>SKUs</th><th>Units in Stock</th><th>Value</th></tr></thead>
          <motion.tbody variants={staggerContainer(0.04)} initial="hidden" animate="show">
            {rows.map(([category, c]) => (
              <motion.tr key={category} variants={fadeUp}>
                <td>{category}</td>
                <td className="mono">{c.skus}</td>
                <td className="mono">{c.units}</td>
                <td className="mono">{rupee(c.value)}</td>
              </motion.tr>
            ))}
          </motion.tbody>
        </table>
      </div>
    </>
  );
}
