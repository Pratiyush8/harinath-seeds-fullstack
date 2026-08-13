import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { api, rupee, ORDER_STAGES } from "../api/client.js";
import { useToast } from "../context/ToastContext.jsx";

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const presetId = searchParams.get("id") || "";
  const [id, setId] = useState(presetId);
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => { setId(presetId); }, [presetId]);

  async function track(e) {
    if (e) e.preventDefault();
    if (!id.trim() || !PHONE_OK(phone)) {
      toast("Enter both Order ID and a valid 10-digit phone number", "err");
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const o = await api.trackOrder(id.trim(), phone.trim());
      setOrder(o);
    } catch (err) {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }

  function PHONE_OK(p) { return /^[0-9]{10}$/.test(p); }

  const stageIdx = order ? (order.status === "Cancelled" ? -1 : ORDER_STAGES.indexOf(order.status)) : -1;
  const fillPct = stageIdx <= 0 ? 0 : (stageIdx / (ORDER_STAGES.length - 1)) * 100;

  return (
    <section className="section wrap" style={{ maxWidth: 720 }}>
      <span className="eyebrow">Order Tracking</span>
      <h3 style={{ marginBottom: 20 }}>Track Your Order</h3>
      <motion.div className="form-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <form onSubmit={track}>
          <div className="field-row">
            <div className="field">
              <label>Order ID</label>
              <input className="input" value={id} onChange={e => setId(e.target.value)} placeholder="e.g. HSO12345678" />
            </div>
            <div className="field">
              <label>Phone Number used at checkout</label>
              <input className="input" value={phone} maxLength={10} onChange={e => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="10-digit mobile number" />
            </div>
          </div>
          <motion.button className="btn btn-primary" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} type="submit" disabled={loading}>{loading ? "Searching…" : "Track Order"}</motion.button>
        </form>
      </motion.div>

      <AnimatePresence mode="wait">
        {searched && !loading && (
          <motion.div
            key={order ? order.id : "not-found"}
            style={{ marginTop: 26 }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            {!order ? (
              <div className="empty-state"><h4>No matching order found</h4><p>Double check your Order ID and phone number.</p></div>
            ) : (
              <div className="panel">
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 6 }}>
                  <div>
                    <b className="mono">{order.id}</b>
                    <p className="small-note">Placed on {new Date(order.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                  </div>
                  <span className={`badge ${order.status.toLowerCase()}`}>{order.status}</span>
                </div>

                {order.status === "Cancelled" ? (
                  <p style={{ color: "var(--rust-600)", marginTop: 16 }}>This order was cancelled.</p>
                ) : (
                  <div className="timeline">
                    <motion.div className="tl-fill" initial={{ width: 0 }} animate={{ width: `${fillPct}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }} />
                    {ORDER_STAGES.map((s, i) => (
                      <motion.div
                        key={s}
                        className={`tl-step ${i < stageIdx ? "done" : i === stageIdx ? "current" : ""}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.1 + i * 0.08 }}
                      >
                        <motion.div
                          className="tl-dot"
                          animate={i === stageIdx ? { scale: [1, 1.15, 1] } : {}}
                          transition={{ duration: 1.4, repeat: i === stageIdx ? Infinity : 0, ease: "easeInOut" }}
                        >
                          {i < stageIdx ? "✓" : i + 1}
                        </motion.div>
                        <span>{s}</span>
                      </motion.div>
                    ))}
                  </div>
                )}

                <div className="divider" />
                <h4 style={{ marginBottom: 10, fontSize: 15 }}>Items</h4>
                {order.items.map((it, i) => (
                  <div className="sum-row" key={i}><span>{it.name} ({it.packQty}{it.packUnit}) × {it.qty}</span><span className="mono">{rupee(it.price * it.qty)}</span></div>
                ))}
                <div className="sum-row total"><span>Total</span><span>{rupee(order.total)}</span></div>
                <p className="small-note">Delivering to {order.customer.city}, {order.customer.state} · Payment: {order.payment.method === "cod" ? "Cash on Delivery" : "Online / UPI"}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
