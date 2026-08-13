import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useCustomerAuth } from "../context/CustomerAuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { scaleIn } from "../motion/variants.js";
import logo from "../assets/logo.png";

const PHONE_RE = /^[0-9]{10}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CustomerRegister() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { register } = useCustomerAuth();
  const toast = useToast();
  const navigate = useNavigate();

  function update(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Required";
    if (!EMAIL_RE.test(form.email.trim())) errs.email = "Enter a valid email address";
    if (form.phone && !PHONE_RE.test(form.phone)) errs.phone = "Enter a valid 10-digit phone number";
    if (form.password.length < 6) errs.password = "At least 6 characters";
    if (form.confirm !== form.password) errs.confirm = "Passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      toast("Account created — welcome!");
      navigate("/account");
    } catch (err) {
      toast(err.message || "Could not create account", "err");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="wrap">
      <motion.div className="login-box" style={{ maxWidth: 440 }} variants={scaleIn} initial="hidden" animate="show">
        <img src={logo} alt="Harinath Seeds" />
        <h3 style={{ fontSize: 22, marginBottom: 4 }}>Create Account</h3>
        <p style={{ color: "var(--ink-600)", fontSize: 13.5, marginBottom: 22 }}>Save your details and track orders faster</p>
        <form onSubmit={handleSubmit}>
          <div className="field" style={{ textAlign: "left" }}>
            <label>Full Name</label>
            <input className="input" value={form.name} onChange={e => update("name", e.target.value)} placeholder="e.g. Ramesh Kumar" />
            {errors.name && <div className="error-text">{errors.name}</div>}
          </div>
          <div className="field" style={{ textAlign: "left" }}>
            <label>Email</label>
            <input className="input" type="email" value={form.email} onChange={e => update("email", e.target.value)} placeholder="you@example.com" />
            {errors.email && <div className="error-text">{errors.email}</div>}
          </div>
          <div className="field" style={{ textAlign: "left" }}>
            <label>Phone (optional)</label>
            <input className="input" value={form.phone} maxLength={10} onChange={e => update("phone", e.target.value.replace(/\D/g, ""))} placeholder="10-digit mobile number" />
            {errors.phone && <div className="error-text">{errors.phone}</div>}
          </div>
          <div className="field" style={{ textAlign: "left" }}>
            <label>Password</label>
            <input className="input" type="password" value={form.password} onChange={e => update("password", e.target.value)} placeholder="At least 6 characters" />
            {errors.password && <div className="error-text">{errors.password}</div>}
          </div>
          <div className="field" style={{ textAlign: "left" }}>
            <label>Confirm Password</label>
            <input className="input" type="password" value={form.confirm} onChange={e => update("confirm", e.target.value)} placeholder="Re-enter password" />
            {errors.confirm && <div className="error-text">{errors.confirm}</div>}
          </div>
          <motion.button className="btn btn-primary" style={{ width: "100%" }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} type="submit" disabled={submitting}>
            {submitting ? "Creating account…" : "Create Account"}
          </motion.button>
        </form>
        <p className="small-note" style={{ marginTop: 14 }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </motion.div>
    </section>
  );
}
