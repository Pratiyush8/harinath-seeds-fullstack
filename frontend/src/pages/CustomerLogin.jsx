import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useCustomerAuth } from "../context/CustomerAuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { scaleIn } from "../motion/variants.js";
import logo from "../assets/logo.png";

export default function CustomerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useCustomerAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      toast("Welcome back!");
      navigate(location.state?.from || "/account");
    } catch (err) {
      toast(err.message || "Could not log in", "err");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="wrap">
      <motion.div className="login-box" variants={scaleIn} initial="hidden" animate="show">
        <img src={logo} alt="Harinath Seeds" />
        <h3 style={{ fontSize: 22, marginBottom: 4 }}>Log In</h3>
        <p style={{ color: "var(--ink-600)", fontSize: 13.5, marginBottom: 22 }}>Access your Harinath Seeds account</p>
        <form onSubmit={handleSubmit}>
          <div className="field" style={{ textAlign: "left" }}>
            <label>Email</label>
            <input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="field" style={{ textAlign: "left" }}>
            <label>Password</label>
            <input className="input" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" />
          </div>
          <motion.button className="btn btn-primary" style={{ width: "100%" }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} type="submit" disabled={submitting}>
            {submitting ? "Logging in…" : "Log In"}
          </motion.button>
        </form>
        <p className="small-note" style={{ marginTop: 14 }}>
          New here? <Link to="/register">Create an account</Link>
        </p>
      </motion.div>
    </section>
  );
}
