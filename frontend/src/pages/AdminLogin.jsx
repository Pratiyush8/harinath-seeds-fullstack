import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { scaleIn } from "../motion/variants.js";
import logo from "../assets/logo.png";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(password);
      toast("Welcome back, Admin");
      navigate("/admin");
    } catch (err) {
      toast(err.message || "Incorrect password", "err");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="wrap">
      <motion.div className="login-box" variants={scaleIn} initial="hidden" animate="show">
        <img src={logo} alt="Harinath Seeds" />
        <h3 style={{ fontSize: 22, marginBottom: 4 }}>Admin Console</h3>
        <p style={{ color: "var(--ink-600)", fontSize: 13.5, marginBottom: 22 }}>Manage seed inventory and orders for Harinath Seeds</p>
        <form onSubmit={handleSubmit}>
          <div className="field" style={{ textAlign: "left" }}>
            <label>Admin Password</label>
            <input className="input" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" />
          </div>
          <motion.button className="btn btn-primary" style={{ width: "100%" }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} type="submit" disabled={submitting}>
            {submitting ? "Logging in…" : "Log In"}
          </motion.button>
        </form>
        <p className="small-note" style={{ marginTop: 14 }}>Demo password: <code className="mono">harinath@admin123</code></p>
      </motion.div>
    </section>
  );
}
