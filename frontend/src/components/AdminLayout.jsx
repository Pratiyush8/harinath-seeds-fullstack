import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext.jsx";

function buildGroups(isSuperAdmin) {
  return [
    {
      label: null,
      links: [{ to: "/admin", end: true, label: "📊 Dashboard" }]
    },
    {
      label: "Products",
      links: [
        { to: "/admin/products", end: false, label: "🌾 Products" },
        ...(isSuperAdmin ? [{ to: "/admin/pricing", end: false, label: "💰 Pricing" }] : []),
        { to: "/admin/customers", end: false, label: "👥 Customers" },
        ...(isSuperAdmin ? [{ to: "/admin/categories", end: false, label: "🏷️ Categories" }] : [])
      ]
    },
    {
      label: "Stock",
      links: [
        { to: "/admin/stock", end: false, label: "📦 Stock" },
        { to: "/admin/inventory", end: false, label: "🗃️ Inventory" },
        ...(isSuperAdmin ? [{ to: "/admin/reports", end: false, label: "📈 Reports" }] : [])
      ]
    },
    {
      label: "Orders",
      links: [
        { to: "/admin/orders", end: false, label: "🧾 Orders" },
        ...(isSuperAdmin ? [{ to: "/admin/sales", end: false, label: "💹 Sales" }] : []),
        ...(isSuperAdmin ? [{ to: "/admin/offers", end: false, label: "🎁 Offers" }] : [])
      ]
    },
    {
      label: "Admin",
      links: [
        ...(isSuperAdmin ? [{ to: "/admin/accounts", end: false, label: "👤 Accounts" }] : []),
        { to: "/admin/activity", end: false, label: "🕒 Activity" },
        { to: "/admin/recycle-bin", end: false, label: "🗑️ Recycle Bin" }
      ]
    }
  ];
}

export default function AdminLayout() {
  const location = useLocation();
  const { isSuperAdmin, admin } = useAuth();
  const GROUPS = buildGroups(isSuperAdmin);

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        {admin && (
          <div className="nav-group-label" style={{ marginBottom: 4 }}>
            {admin.name} · {isSuperAdmin ? "Super Admin" : "Staff Admin"}
          </div>
        )}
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
