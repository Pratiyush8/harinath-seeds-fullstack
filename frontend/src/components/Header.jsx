import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCustomerAuth } from "../context/CustomerAuthContext.jsx";
import logo from "../assets/logo.png";

export default function Header() {
  const { count, setIsOpen } = useCart();
  const { isAdmin, logout } = useAuth();
  const { isCustomer, user } = useCustomerAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const inAdmin = location.pathname.startsWith("/admin") && isAdmin;

  return (
    <header className="site">
      <div className="header-inner wrap" style={{ paddingLeft: 0, paddingRight: 0 }}>
        <Link to="/" className="brand" style={{ textDecoration: "none" }}>
          <motion.img
            src={logo}
            alt="Harinath Seeds logo"
            className="brand-mark-img"
            whileHover={{ rotate: -8, scale: 1.06 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
          />
          <div className="brand-text">
            <h1>Harinath Seeds</h1>
            <span>Since 1998 · Pan-India Seed Supply</span>
          </div>
        </Link>

        {inAdmin ? (
          <>
            <nav className="main-nav">
              <span style={{ color: "var(--gold-500)", fontFamily: "'IBM Plex Mono',monospace", fontSize: "12.5px" }}>ADMIN CONSOLE</span>
            </nav>
            <div className="header-actions">
              <button className="btn btn-outline btn-sm" style={{ borderColor: "var(--paper-100)", color: "var(--paper-50)" }} onClick={() => navigate("/")}>← Storefront</button>
              <button className="btn btn-ghost btn-sm" style={{ color: "var(--paper-50)" }} onClick={() => { logout(); navigate("/"); }}>Log out</button>
            </div>
          </>
        ) : (
          <>
            <nav className="main-nav">
              <Link className="navlink" to="/">Home</Link>
              <Link className="navlink" to="/shop">Shop All</Link>
              <Link className="navlink" to="/track">Track Order</Link>
              <Link className="navlink" to={isCustomer ? "/account" : "/login"}>{isCustomer ? `Hi, ${user?.name?.split(" ")[0]}` : "Login"}</Link>
            </nav>
            <div className="header-actions">
              <motion.button
                className="icon-btn"
                onClick={() => setIsOpen(true)}
                aria-label="Open cart"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
              >
                🛍️
                <AnimatePresence>
                  {count > 0 && (
                    <motion.span
                      key={count}
                      className="cart-count"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    >
                      {count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
              <motion.button
                className="hamburger"
                onClick={() => setMobileOpen(o => !o)}
                aria-label="Menu"
                whileTap={{ scale: 0.9 }}
                animate={{ rotate: mobileOpen ? 90 : 0 }}
              >
                ☰
              </motion.button>
            </div>
          </>
        )}
      </div>
      {!inAdmin && (
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              className="mobile-nav open"
              style={{ overflow: "hidden" }}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <button onClick={() => { setMobileOpen(false); navigate("/"); }}>Home</button>
              <button onClick={() => { setMobileOpen(false); navigate("/shop"); }}>Shop All</button>
              <button onClick={() => { setMobileOpen(false); navigate("/track"); }}>Track Order</button>
              <button onClick={() => { setMobileOpen(false); navigate(isCustomer ? "/account" : "/login"); }}>{isCustomer ? "My Account" : "Login"}</button>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </header>
  );
}
