import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";

const GROUPS = [
  {
    label: null,
    links: [{ to: "/admin", end: true, label: "📊 Dashboard" }]
  },
  {
    label: "Products",
    links: [
      { to: "/admin/products", end: false, label: "🌾 Products" },
      { to: "/admin/pricing", end: false, label: "💰 Pricing" },
      { to: "/admin/customers", end: false, label: "👥 Customers" },
      { to: "/admin/categories", end: false, label: "🏷️ Categories" }
    ]
  },
  {
    label: "Stock",
    links: [
      { to: "/admin/stock", end: false, label: "📦 Stock" },
      { to: "/admin/inventory", end: false, label: "🗃️ Inventory" },
      { to: "/admin/reports", end: false, label: "📈 Reports" }
    ]
  },
  {
    label: "Orders",
    links: [
      { to: "/admin/orders", end: false, label: "🧾 Orders" },
      { to: "/admin/sales", end: false, label: "💹 Sales" },
      { to: "/admin/offers", end: false, label: "🎁 Offers" }
    ]
  }
];

export default function AdminLayout() {
  const location = useLocation();

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        {GROUPS.map((group, gi) => (
          <div className="nav-group" key={group.label || `top-${gi}`}>
            {group.label && <div className="nav-group-label">{group.label}</div>}
            {group.links.map(link => {
              const isActive = link.end ? location.pathname === link.to : location.pathname.startsWith(link.to);
              return (
                <NavLink key={link.to} to={link.to} end={link.end} className={`navlink ${isActive ? "active" : ""}`} style={{ position: "relative" }}>
                  {isActive && (
                    <motion.span
                      layoutId="admin-nav-indicator"
                      style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: "var(--gold-500)" }}
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  {link.label}
                </NavLink>
              );
            })}
          </div>
        ))}
      </aside>
      <motion.main
        className="admin-main"
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Outlet />
      </motion.main>
    </div>
  );
}
