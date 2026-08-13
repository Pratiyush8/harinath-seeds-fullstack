import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useCart } from "../context/CartContext.jsx";
import { useCustomerAuth } from "../context/CustomerAuthContext.jsx";
import { api, rupee, calcShipping, catIcon, imageSrc } from "../api/client.js";
import { overlayVariants, drawerVariants } from "../motion/variants.js";

export default function CartDrawer({ categories }) {
  const { cart, isOpen, setIsOpen, changeQty } = useCart();
  const { isCustomer } = useCustomerAuth();
  const [products, setProducts] = useState({});
  const navigate = useNavigate();

  function goToCheckout() {
    setIsOpen(false);
    if (!isCustomer) {
      navigate("/login", { state: { from: "/checkout" } });
    } else {
      navigate("/checkout");
    }
  }

  useEffect(() => {
    const missing = cart.filter(c => !products[c.productId]).map(c => c.productId);
    if (missing.length === 0) return;
    Promise.all(missing.map(id => api.getProduct(id).catch(() => null))).then(results => {
      setProducts(prev => {
        const next = { ...prev };
        results.forEach(p => { if (p) next[p.id] = p; });
        return next;
      });
    });
  }, [cart]); // eslint-disable-line react-hooks/exhaustive-deps

  const subtotal = cart.reduce((s, c) => {
    const p = products[c.productId];
    return p ? s + p.price * c.qty : s;
  }, 0);
  const shipping = calcShipping(subtotal, null);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="overlay"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setIsOpen(false)}
          />
          <motion.aside
            className="drawer"
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="drawer-head">
              <h3 style={{ fontSize: 19 }}>Your Cart</h3>
              <motion.button className="close-x" whileTap={{ scale: 0.9 }} onClick={() => setIsOpen(false)}>×</motion.button>
            </div>
            <div className="drawer-body">
              {cart.length === 0 ? (
                <div className="empty-state">
                  <h4>Your cart is empty</h4>
                  <p>Browse our seed packets and add a few to get started.</p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {cart.map(c => {
                    const p = products[c.productId];
                    if (!p) return null;
                    return (
                      <motion.div
                        className="cart-row"
                        key={c.productId}
                        layout
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40, height: 0, paddingTop: 0, paddingBottom: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        <div className="thumb" style={{ background: "var(--leaf-100)", overflow: "hidden" }}>
                          {p.imageUrl ? <img src={imageSrc(p.imageUrl)} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : catIcon(p.category, categories)}
                        </div>
                        <div className="ci-info">
                          <h5>{p.name}</h5>
                          <small>{p.variety} · {p.packQty}{p.packUnit}</small>
                          <div className="ci-controls">
                            <div className="qty-stepper">
                              <motion.button whileTap={{ scale: 0.9 }} onClick={() => changeQty(p.id, -1, p.stock)}>−</motion.button>
                              <span>{c.qty}</span>
                              <motion.button whileTap={{ scale: 0.9 }} onClick={() => changeQty(p.id, 1, p.stock)}>+</motion.button>
                            </div>
                            <b className="mono">{rupee(p.price * c.qty)}</b>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
            {cart.length > 0 && (
              <div className="drawer-foot">
                <div className="sum-row"><span>Subtotal</span><span className="mono">{rupee(subtotal)}</span></div>
                <div className="sum-row"><span>Delivery{shipping === 0 ? " (free over ₹499)" : ""}</span><span className="mono">{shipping === 0 ? "FREE" : rupee(shipping)}</span></div>
                <div className="sum-row total"><span>Total</span><span>{rupee(subtotal + shipping)}</span></div>
                <motion.button
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: 14 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={goToCheckout}
                >
                  Proceed to Checkout →
                </motion.button>
                <p className="small-note" style={{ textAlign: "center" }}>
                  {isCustomer ? "Delivering all over India · COD available" : "Log in required to place an order"}
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
