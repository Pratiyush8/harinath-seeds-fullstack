import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { api, rupee } from "../api/client.js";
import { useCustomerAuth } from "../context/CustomerAuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { staggerContainer, fadeUp } from "../motion/variants.js";

export default function MyAccount() {
  const { user, token, logout } = useCustomerAuth();
  const [orders, setOrders] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    api.getMyOrders(token).then(setOrders).catch(() => setOrders([]));
  }, [token]);

  function handleLogout() {
    logout();
    toast("Logged out");
    navigate("/");
  }

  return (
    <motion.section className="section wrap" style={{ maxWidth: 800 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <span className="eyebrow">My Account</span>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <div>
          <h3 style={{ marginBottom: 4 }}>{user?.name}</h3>
          <p className="small-note">{user?.email}{user?.phone ? ` · ${user.phone}` : ""}</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={handleLogout}>Log out</button>
      </div>

      <div className="panel">
        <h4>Order History</h4>
        {orders === null ? (
          <div className="empty-state">Loading…</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <h4>No orders yet</h4>
            <p>Your placed orders will show up here.</p>
            <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => navigate("/shop")}>Shop Seeds</button>
          </div>
        ) : (
          <motion.div variants={staggerContainer(0.06)} initial="hidden" animate="show">
            {orders.map(o => (
              <motion.div key={o.id} variants={fadeUp} style={{ padding: "14px 0", borderBottom: "1px solid var(--paper-200)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <b className="mono">{o.id}</b>
                    <p className="small-note">
                      Placed on {new Date(o.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {" · "}{o.items.reduce((s, i) => s + i.qty, 0)} pack(s)
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className={`badge ${o.status.toLowerCase()}`}>{o.status}</span>
                    <p className="mono" style={{ marginTop: 6 }}>{rupee(o.total)}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}
