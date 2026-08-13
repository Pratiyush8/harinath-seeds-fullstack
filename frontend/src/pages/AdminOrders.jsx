import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { api, rupee, ORDER_STAGES } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import OrderModal from "../components/OrderModal.jsx";

export default function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [viewing, setViewing] = useState(null);

  function load() {
    const params = {};
    if (status !== "All") params.status = status;
    if (q) params.q = q;
    api.getOrders(params, token).then(setOrders).catch(() => setOrders([]));
  }
  useEffect(load, [q, status, token]);

  return (
    <>
      <div style={{ marginBottom: 18 }}><span className="eyebrow">Fulfilment</span><h3>Manage Orders</h3></div>

      <div className="toolbar">
        <div className="search-box"><input className="input" placeholder="Search by Order ID, name or phone..." value={q} onChange={e => setQ(e.target.value)} /></div>
        <select className="input" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="All">All Statuses</option>
          {ORDER_STAGES.concat(["Cancelled"]).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>Order ID</th><th>Customer</th><th>State</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {orders === null ? (
              <tr><td colSpan={8}><div className="empty-state">Loading…</div></td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan={8}><div className="empty-state">No orders match your filters.</div></td></tr>
            ) : orders.map((o, i) => (
              <motion.tr
                key={o.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(i, 10) * 0.03 }}
              >
                <td className="mono">{o.id}</td>
                <td>{o.customer.name}<br /><span style={{ color: "var(--ink-600)", fontSize: 12 }}>{o.customer.phone}</span></td>
                <td>{o.customer.state}</td>
                <td>{o.items.reduce((s, i) => s + i.qty, 0)} pack(s)</td>
                <td className="mono">{rupee(o.total)}</td>
                <td style={{ textTransform: "capitalize" }}>{o.payment.method === "cod" ? "COD" : "Online"}</td>
                <td><span className={`badge ${o.status.toLowerCase()}`}>{o.status}</span></td>
                <td className="row-actions"><button className="btn btn-outline btn-sm" onClick={() => setViewing(o)}>View</button></td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {viewing && (
          <OrderModal key="order-modal" order={viewing} onClose={() => setViewing(null)} onUpdated={() => { load(); setViewing(null); }} />
        )}
      </AnimatePresence>
    </>
  );
}
