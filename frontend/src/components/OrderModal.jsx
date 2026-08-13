import { useState } from "react";
import { motion } from "motion/react";
import { api, rupee, ORDER_STAGES } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { overlayVariants, modalVariants } from "../motion/variants.js";

export default function OrderModal({ order, onClose, onUpdated }) {
  const { token } = useAuth();
  const toast = useToast();
  const [status, setStatus] = useState(order.status);
  const [saving, setSaving] = useState(false);

  async function handleChange(newStatus) {
    setStatus(newStatus);
    setSaving(true);
    try {
      await api.updateOrderStatus(order.id, newStatus, token);
      toast("Order status updated to " + newStatus);
      onUpdated();
    } catch (err) {
      toast(err.message || "Could not update status", "err");
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      className="modal-overlay"
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div className="modal" variants={modalVariants} initial="hidden" animate="visible" exit="exit">
        <div className="modal-head">
          <h3 className="mono" style={{ fontSize: 18 }}>{order.id}</h3>
          <motion.button className="close-x" whileTap={{ scale: 0.9 }} onClick={onClose}>×</motion.button>
        </div>
        <div className="modal-body">
          <div className="field">
            <label>Update Order Status</label>
            <select className="input" value={status} disabled={saving} onChange={e => handleChange(e.target.value)}>
              {ORDER_STAGES.concat(["Cancelled"]).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="divider" />
          <h4 style={{ fontSize: 14.5, marginBottom: 8 }}>Customer</h4>
          <p style={{ fontSize: 14, lineHeight: 1.7 }}>
            {order.customer.name} · {order.customer.phone}{order.customer.email ? " · " + order.customer.email : ""}<br />
            {order.customer.address}, {order.customer.city}, {order.customer.state} – {order.customer.pincode}
          </p>
          <div className="divider" />
          <h4 style={{ fontSize: 14.5, marginBottom: 8 }}>Items</h4>
          {order.items.map((it, i) => (
            <div className="sum-row" key={i}><span>{it.name} ({it.packQty}{it.packUnit}) × {it.qty}</span><span className="mono">{rupee(it.price * it.qty)}</span></div>
          ))}
          <div className="sum-row"><span>Delivery</span><span className="mono">{order.shipping === 0 ? "FREE" : rupee(order.shipping)}</span></div>
          {order.codFee > 0 && <div className="sum-row"><span>COD Fee</span><span className="mono">{rupee(order.codFee)}</span></div>}
          <div className="sum-row total"><span>Total</span><span>{rupee(order.total)}</span></div>
          <p className="small-note">Payment: {order.payment.method === "cod" ? "Cash on Delivery" : "Online / UPI"} — {order.payment.status}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
