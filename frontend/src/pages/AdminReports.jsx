import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api, rupee } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { staggerContainer, fadeUp } from "../motion/variants.js";

export default function AdminReports() {
  const { token } = useAuth();
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.getSalesReport(token).then(setReport).catch(() => setReport(null));
  }, [token]);

  if (!report) return <p className="loading-page">Loading reports…</p>;

  const maxTrend = Math.max(1, ...report.trend.map(t => t.revenue));
  const maxCategory = Math.max(1, ...report.byCategory.map(c => c.revenue));

  return (
    <>
      <div style={{ marginBottom: 18 }}><span className="eyebrow">Stock · Reports</span><h3>Revenue Reports</h3></div>

      <div className="panel">
        <h4>Revenue — Last 14 Days</h4>
        {report.trend.length === 0 ? (
          <p className="small-note">No orders placed in the last 14 days.</p>
        ) : (
          <motion.div variants={staggerContainer(0.04)} initial="hidden" animate="show">
            {report.trend.map(t => (
              <motion.div className="bar-row" key={t.day} variants={fadeUp}>
                <span className="label mono" style={{ width: 90 }}>{new Date(t.day).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                <div className="bar-track">
                  <motion.div
                    className="bar-fill"
                    style={{ background: "var(--leaf-600)" }}
                    initial={{ width: 0 }}
                    animate={{ width: `${(t.revenue / maxTrend) * 100}%` }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
                <span className="val mono" style={{ width: 90 }}>{rupee(t.revenue)}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <div className="panel">
        <h4>Revenue by Category</h4>
        {report.byCategory.length === 0 ? (
          <p className="small-note">No sales recorded yet.</p>
        ) : (
          <motion.div variants={staggerContainer(0.05)} initial="hidden" animate="show">
            {report.byCategory.map(c => (
              <motion.div className="bar-row" key={c.category} variants={fadeUp}>
                <span className="label" style={{ width: 140 }}>{c.category}</span>
                <div className="bar-track">
                  <motion.div
                    className="bar-fill"
                    style={{ background: "var(--gold-500)" }}
                    initial={{ width: 0 }}
                    animate={{ width: `${(c.revenue / maxCategory) * 100}%` }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
                <span className="val mono" style={{ width: 90 }}>{rupee(c.revenue)}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </>
  );
}
