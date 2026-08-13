import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api, rupee } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { staggerContainer, gridItem, fadeUp } from "../motion/variants.js";

export default function AdminSales() {
  const { token } = useAuth();
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.getSalesReport(token).then(setReport).catch(() => setReport(null));
  }, [token]);

  if (!report) return <p className="loading-page">Loading sales…</p>;

  const maxQty = Math.max(1, ...report.topProducts.map(p => p.qty));

  return (
    <>
      <div style={{ marginBottom: 18 }}><span className="eyebrow">Orders · Sales</span><h3>Sales Overview</h3></div>

      <motion.div className="stat-grid" variants={staggerContainer(0.06)} initial="hidden" animate="show">
        <motion.div className="stat-card" variants={gridItem}><b>{rupee(report.totalRevenue)}</b><span>Total Revenue</span></motion.div>
        <motion.div className="stat-card" variants={gridItem}><b>{report.totalOrders}</b><span>Total Orders</span></motion.div>
        <motion.div className="stat-card" variants={gridItem}><b>{rupee(report.avgOrderValue)}</b><span>Avg. Order Value</span></motion.div>
      </motion.div>

      <div className="panel">
        <h4>Top Selling Seeds</h4>
        {report.topProducts.length === 0 ? (
          <p className="small-note">No sales recorded yet.</p>
        ) : (
          <motion.div variants={staggerContainer(0.05)} initial="hidden" animate="show">
            {report.topProducts.map(p => (
              <motion.div className="bar-row" key={p.id} variants={fadeUp}>
                <span className="label" style={{ width: 160 }}>{p.name}</span>
                <div className="bar-track">
                  <motion.div
                    className="bar-fill"
                    style={{ background: "var(--leaf-600)" }}
                    initial={{ width: 0 }}
                    animate={{ width: `${(p.qty / maxQty) * 100}%` }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
                <span className="val mono" style={{ width: 60 }}>{p.qty} sold</span>
                <span className="val mono" style={{ width: 90 }}>{rupee(p.revenue)}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </>
  );
}
