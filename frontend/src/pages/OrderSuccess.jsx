import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { staggerContainer, fadeUp } from "../motion/variants.js";

export default function OrderSuccess() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState("");

  useEffect(() => {
    // Order id is trusted from the successful create-order redirect;
    // we don't have the phone number here so we just greet generically.
    setName("");
  }, [id]);

  return (
    <section className="section wrap">
      <motion.div className="success-box" variants={staggerContainer(0.08, 0.1)} initial="hidden" animate="show">
        <motion.div
          className="success-icon"
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.05 }}
        >
          ✓
        </motion.div>
        <motion.h3 style={{ fontSize: 24 }} variants={fadeUp}>Order placed successfully!</motion.h3>
        <motion.p style={{ color: "var(--ink-600)", marginTop: 8 }} variants={fadeUp}>Thank you for shopping with Harinath Seeds. Your seeds are being prepared for dispatch.</motion.p>
        <motion.div className="order-id-tag" variants={fadeUp}>{id}</motion.div>
        <motion.p className="small-note" variants={fadeUp}>Save this Order ID (and the phone number you checked out with) to track your delivery status anytime.</motion.p>
        <motion.div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 22, flexWrap: "wrap" }} variants={fadeUp}>
          <motion.button className="btn btn-primary" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate(`/track?id=${id}`)}>Track this order</motion.button>
          <motion.button className="btn btn-outline" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate("/shop")}>Continue Shopping</motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
}
