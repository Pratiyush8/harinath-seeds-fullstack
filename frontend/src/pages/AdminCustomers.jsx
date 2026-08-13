import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api, rupee } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminCustomers() {
  const { token } = useAuth();
  const [customers, setCustomers] = useState(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    const handle = setTimeout(() => {
      api.getCustomers({ q }, token).then(setCustomers).catch(() => setCustomers([]));
    }, 250);
    return () => clearTimeout(handle);
  }, [q, token]);

  return (
    <>
      <div style={{ marginBottom: 18 }}><span className="eyebrow">Products · Customers</span><h3>Registered Customers</h3></div>

      <div className="toolbar">
        <div className="search-box"><input className="input" placeholder="Search by name, email or phone..." value={q} onChange={e => setQ(e.target.value)} /></div>
      </div>

      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table className="data">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Orders</th><th>Total Spent</th></tr></thead>
          <tbody>
            {customers === null ? (
              <tr><td colSpan={6}><div className="empty-state">Loading…</div></td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={6}><div className="empty-state">No customers found.</div></td></tr>
            ) : customers.map((c, i) => (
              <motion.tr key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: Math.min(i, 10) * 0.03 }}>
                <td><b>{c.name}</b></td>
                <td>{c.email}</td>
                <td>{c.phone || "—"}</td>
                <td>{new Date(c.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                <td className="mono">{c.orderCount}</td>
                <td className="mono">{rupee(c.totalSpent)}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
