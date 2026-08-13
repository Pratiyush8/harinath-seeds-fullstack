import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { api, rupee, calcShipping, calcCOD, INDIA_STATES, REMOTE_STATES } from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useCustomerAuth } from "../context/CustomerAuthContext.jsx";

const PHONE_RE = /^[0-9]{10}$/;
const PINCODE_RE = /^[0-9]{6}$/;

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, token } = useCustomerAuth();

  const [products, setProducts] = useState({});
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: "", city: "", pincode: "", state: ""
  });
  const [payment, setPayment] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    Promise.all(cart.map(c => api.getProduct(c.productId).catch(() => null))).then(results => {
      const map = {};
      results.forEach(p => { if (p) map[p.id] = p; });
      setProducts(map);
    });
  }, [cart]);

  const subtotal = cart.reduce((s, c) => {
    const p = products[c.productId];
    return p ? s + p.price * c.qty : s;
  }, 0);
  const shipping = calcShipping(subtotal, form.state);
  const cod = calcCOD(subtotal, payment);
  const total = subtotal + shipping + cod;

  function update(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function placeOrder(e) {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Required";
    if (!PHONE_RE.test(form.phone)) errs.phone = "Enter a valid 10-digit phone number";
    if (!form.address.trim()) errs.address = "Required";
    if (!form.city.trim()) errs.city = "Required";
    if (!PINCODE_RE.test(form.pincode)) errs.pincode = "Enter a valid 6-digit pincode";
    if (!form.state) errs.state = "Select your state";
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast("Please fix the highlighted fields", "err");
      return;
    }

    setSubmitting(true);
    try {
      const order = await api.createOrder({
        customer: { ...form },
        items: cart.map(c => ({ productId: c.productId, qty: c.qty })),
        paymentMethod: payment
      }, token);
      clearCart();
      navigate(`/order-success/${order.id}`);
    } catch (err) {
      toast(err.message || "Could not place order", "err");
    } finally {
      setSubmitting(false);
    }
  }

  if (cart.length === 0) {
    return (
      <section className="section wrap">
        <div className="empty-state">
          <h4>Your cart is empty</h4>
          <p>Add some seeds before checking out.</p>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => navigate("/shop")}>Shop Seeds</button>
        </div>
      </section>
    );
  }

  return (
    <motion.section className="section wrap" style={{ paddingTop: 30 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <span className="eyebrow">Checkout</span>
      <h3 style={{ marginBottom: 24 }}>Delivery Details</h3>
      <div className="checkout-grid">
        <motion.div className="form-card" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.05 }}>
          <form onSubmit={placeOrder}>
            <div className="field-row">
              <div className="field">
                <label>Full Name</label>
                <input className="input" value={form.name} onChange={e => update("name", e.target.value)} placeholder="e.g. Ramesh Kumar" />
                {errors.name && <div className="error-text">{errors.name}</div>}
              </div>
              <div className="field">
                <label>Phone Number</label>
                <input className="input" value={form.phone} maxLength={10} onChange={e => update("phone", e.target.value.replace(/\D/g, ""))} placeholder="10-digit mobile number" />
                {errors.phone && <div className="error-text">{errors.phone}</div>}
              </div>
            </div>
            <div className="field">
              <label>Email (optional)</label>
              <input className="input" type="email" value={form.email} onChange={e => update("email", e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="field">
              <label>Full Address</label>
              <textarea className="input" rows={3} value={form.address} onChange={e => update("address", e.target.value)} placeholder="House no, street, locality" />
              {errors.address && <div className="error-text">{errors.address}</div>}
            </div>
            <div className="field-row">
              <div className="field">
                <label>City / Town</label>
                <input className="input" value={form.city} onChange={e => update("city", e.target.value)} placeholder="e.g. Durg" />
                {errors.city && <div className="error-text">{errors.city}</div>}
              </div>
              <div className="field">
                <label>Pincode</label>
                <input className="input" value={form.pincode} maxLength={6} onChange={e => update("pincode", e.target.value.replace(/\D/g, ""))} placeholder="6-digit PIN code" />
                {errors.pincode && <div className="error-text">{errors.pincode}</div>}
              </div>
            </div>
            <div className="field">
              <label>State</label>
              <select className="input" value={form.state} onChange={e => update("state", e.target.value)}>
                <option value="">Select your state</option>
                {INDIA_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.state && <div className="error-text">{errors.state}</div>}
            </div>
            <div className="divider" />
            <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "var(--ink-600)", marginBottom: 10, fontFamily: "'IBM Plex Mono',monospace" }}>PAYMENT METHOD</label>
            <div className="pay-options">
              <motion.div className={`pay-opt ${payment === "cod" ? "active" : ""}`} whileTap={{ scale: 0.98 }} onClick={() => setPayment("cod")}>
                <b>💵 Cash on Delivery</b><span>Pay when your seeds arrive</span>
              </motion.div>
              <motion.div className={`pay-opt ${payment === "online" ? "active" : ""}`} whileTap={{ scale: 0.98 }} onClick={() => setPayment("online")}>
                <b>📲 UPI / Online</b><span>Pay now via UPI (demo)</span>
              </motion.div>
            </div>
            <motion.button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 24 }} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} disabled={submitting}>
              {submitting ? "Placing Order…" : "Place Order"}
            </motion.button>
          </form>
        </motion.div>

        <motion.div className="form-card" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <h4 style={{ marginBottom: 14 }}>Order Summary</h4>
          {cart.map(c => {
            const p = products[c.productId];
            if (!p) return null;
            return (
              <div className="sum-row" key={c.productId}><span>{p.name} × {c.qty}</span><span className="mono">{rupee(p.price * c.qty)}</span></div>
            );
          })}
          <div className="divider" />
          <div className="sum-row"><span>Subtotal</span><span className="mono">{rupee(subtotal)}</span></div>
          <div className="sum-row"><span>Delivery</span><span className="mono">{shipping === 0 ? "FREE" : rupee(shipping)}</span></div>
          {cod > 0 && <div className="sum-row"><span>COD Handling</span><span className="mono">{rupee(cod)}</span></div>}
          <div className="sum-row total"><span>Total Payable</span><span>{rupee(total)}</span></div>
          <AnimatePresence mode="wait">
            <motion.p
              key={form.state && REMOTE_STATES.includes(form.state) ? "remote" : "free"}
              className="small-note"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {form.state && REMOTE_STATES.includes(form.state)
                ? `Remote-area surcharge applied for ${form.state}.`
                : "Free delivery on orders above ₹499."}
            </motion.p>
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.section>
  );
}
