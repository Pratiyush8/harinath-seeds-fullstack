import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { scaleIn } from "../motion/variants.js";
import logo from "../assets/logo.png";

const PORTALS = [
  { role: "super_admin", label: "Super Admin" },
  { role: "staff_admin", label: "Staff Admin" }
];

export default function AdminLogin() {
  const [portal, setPortal] = useState("super_admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password, portal);
      toast(`Welcome back, ${PORTALS.find(p => p.role === portal).label}`);
      navigate("/admin");
    } catch (err) {
      toast(err.message || "Incorrect email or password", "err");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="wrap">
      <motion.div className="login-box" variants={scaleIn} initial="hidden" animate="show">
        <img src={logo} alt="Harinath Seeds" />
        <h3 style={{ fontSize: 22, marginBottom: 4 }}>Admin Console</h3>
        <p style={{ color: "var(--ink-600)", fontSize: 13.5, marginBottom: 18 }}>Manage seed inventory and orders for Harinath Seeds</p>

        <div className="pay-options" style={{ marginBottom: 18 }}>
          {PORTALS.map(p => (
            <motion.div
              key={p.role}
              className={`pay-opt ${portal === p.role ? "active" : ""}`}
              whileTap={{ scale: 0.98 }}
              onClick={() => setPortal(p.role)}
              style={{ cursor: "pointer" }}
            >
              <b>{p.role === "super_admin" ? "👑" : "🧑‍💼"} {p.label}</b>
              <span>{p.role === "super_admin" ? "Full access" : "Day-to-day operations"}</span>
            </motion.div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field" style={{ textAlign: "left" }}>
            <label>Admin Email</label>
            <input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@harinathseeds.com" />
          </div>
          <div className="field" style={{ textAlign: "left" }}>
            <label>Password</label>
            <input className="input" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" />
          </div>
          <motion.button className="btn btn-primary" style={{ width: "100%" }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} type="submit" disabled={submitting}>
            {submitting ? "Logging in…" : `Log In as ${PORTALS.find(p => p.role === portal).label}`}
          </motion.button>
        </form>
        <p className="small-note" style={{ marginTop: 14 }}>Staff Admin accounts are created by a Super Admin from the Accounts page.</p>
      </motion.div>
    </section>
  );
}
