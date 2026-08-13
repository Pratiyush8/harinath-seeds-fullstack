import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { api, rupee, ORDER_STAGES } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { staggerContainer, gridItem, fadeUp } from "../motion/variants.js";

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  function load() {
    api.getStats(token).then(setStats).catch(() => setStats(null));
  }
  useEffect(load, [token]);

  if (!stats) return <p className="loading-page">Loading dashboard…</p>;

  const statuses = ORDER_STAGES.concat(["Cancelled"]);
  const maxStatus = Math.max(1, ...statuses.map(s => stats.byStatus[s] || 0));

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22, flexWrap: "wrap", gap: 10 }}>
        <div><span className="eyebrow">Overview</span><h3>Dashboard</h3></div>
        <button className="btn btn-gold btn-sm" onClick={() => navigate("/admin/products?new=1")}>+ Add New Seed</button>
      </div>

      <motion.div className="stat-grid" variants={staggerContainer(0.06)} initial="hidden" animate="show">
        <motion.div className="stat-card" variants={gridItem}><b>{stats.totalProducts}</b><span>Seed Varieties</span></motion.div>
        <motion.div className={`stat-card ${stats.lowStockCount > 0 ? "alert" : ""}`} variants={gridItem}><b>{stats.lowStockCount}</b><span>Low Stock Alerts</span></motion.div>
        <motion.div className={`stat-card ${stats.outOfStockCount > 0 ? "alert" : ""}`} variants={gridItem}><b>{stats.outOfStockCount}</b><span>Out of Stock</span></motion.div>
        <motion.div className="stat-card" variants={gridItem}><b>{stats.totalOrders}</b><span>Total Orders</span></motion.div>
        <motion.div className="stat-card" variants={gridItem}><b>{rupee(stats.revenue)}</b><span>Total Revenue</span></motion.div>
        <motion.div className="stat-card" variants={gridItem}><b>{rupee(stats.stockValue)}</b><span>Inventory Value</span></motion.div>
      </motion.div>

      <div className="panel">
        <h4>Orders by Status</h4>
        {statuses.map(s => (
          <div className="bar-row" key={s}>
            <span className="label">{s}</span>
            <div className="bar-track">
              <motion.div
                className="bar-fill"
                style={{ background: s === "Cancelled" ? "var(--rust-600)" : "var(--leaf-600)" }}
                initial={{ width: 0 }}
                animate={{ width: `${((stats.byStatus[s] || 0) / maxStatus) * 100}%` }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <span className="val">{stats.byStatus[s] || 0}</span>
          </div>
        ))}
      </div>

      <div className="panel">
        <h4>Low Stock Watchlist</h4>
        {stats.lowStockList.length === 0 ? (
          <p className="small-note">All seed varieties are well stocked.</p>
        ) : (
          <table className="data">
            <thead><tr><th>Seed</th><th>Category</th><th>Stock</th><th>Action</th></tr></thead>
            <motion.tbody variants={staggerContainer(0.04)} initial="hidden" animate="show">
              {stats.lowStockList.map(p => (
                <motion.tr key={p.id} variants={fadeUp}>
                  <td>{p.name} <span style={{ color: "var(--ink-600)" }}>({p.variety})</span></td>
                  <td>{p.category}</td>
                  <td><span className="mono" style={{ color: "var(--rust-600)", fontWeight: 700 }}>{p.stock}</span></td>
                  <td><button className="btn btn-outline btn-sm" onClick={() => navigate(`/admin/products?edit=${p.id}`)}>Restock</button></td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        )}
      </div>

      <div className="panel">
        <h4>Recent Orders</h4>
        {stats.recentOrders.length === 0 ? (
          <p className="small-note">No orders yet.</p>
        ) : (
          <table className="data">
            <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
            <motion.tbody variants={staggerContainer(0.04)} initial="hidden" animate="show">
              {stats.recentOrders.map(o => (
                <motion.tr key={o.id} variants={fadeUp} style={{ cursor: "pointer" }} onClick={() => navigate("/admin/orders")}>
                  <td className="mono">{o.id}</td>
                  <td>{o.customerName}<br /><span style={{ color: "var(--ink-600)", fontSize: 12 }}>{o.customerState}</span></td>
                  <td className="mono">{rupee(o.total)}</td>
                  <td><span className={`badge ${o.status.toLowerCase()}`}>{o.status}</span></td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        )}
      </div>
    </>
  );
}
