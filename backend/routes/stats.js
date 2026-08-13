import { Router } from "express";
import db from "../db.js";
import { requireAdmin, requireSuperAdmin } from "../middleware/auth.js";
import { ORDER_STAGES } from "../utils/helpers.js";

const router = Router();

router.get("/", requireAdmin, (req, res) => {
  const products = db.prepare("SELECT price, stock FROM products WHERE deleted_at IS NULL").all();
  const totalProducts = products.length;
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= 5).length;
  const outOfStockCount = products.filter(p => p.stock <= 0).length;
  const stockValue = products.reduce((s, p) => s + p.price * p.stock, 0);

  const orders = db.prepare("SELECT total, status FROM orders").all();
  const totalOrders = orders.length;
  const revenue = orders.reduce((s, o) => s + o.total, 0);

  const byStatus = {};
  ORDER_STAGES.concat(["Cancelled"]).forEach(s => (byStatus[s] = 0));
  orders.forEach(o => { byStatus[o.status] = (byStatus[o.status] || 0) + 1; });

  const recentOrders = db.prepare("SELECT id, date, customer_name, customer_state, total, status FROM orders ORDER BY date DESC LIMIT 6").all();
  const lowStockList = db.prepare("SELECT id, name, variety, category, stock FROM products WHERE stock <= 5 AND deleted_at IS NULL ORDER BY stock ASC LIMIT 12").all();

  res.json({
    totalProducts, lowStockCount, outOfStockCount, stockValue,
    totalOrders, revenue, byStatus,
    recentOrders: recentOrders.map(o => ({
      id: o.id, date: o.date, customerName: o.customer_name, customerState: o.customer_state,
      total: o.total, status: o.status
    })),
    lowStockList: lowStockList.map(p => ({ id: p.id, name: p.name, variety: p.variety, category: p.category, stock: p.stock }))
  });
});

// Sales report — revenue trend, top products, revenue by category. Super Admin only.
router.get("/sales", requireSuperAdmin, (req, res) => {
  const orders = db.prepare("SELECT total FROM orders").all();
  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const totalOrders = orders.length;
  const avgOrderValue = totalOrders ? totalRevenue / totalOrders : 0;

  const since = Date.now() - 14 * 24 * 60 * 60 * 1000;
  const trend = db.prepare(`
    SELECT date(date / 1000, 'unixepoch') AS day, SUM(total) AS revenue, COUNT(*) AS orders
    FROM orders
    WHERE date >= ?
    GROUP BY day
    ORDER BY day ASC
  `).all(since);

  const topProducts = db.prepare(`
    SELECT product_id AS id, name, SUM(qty) AS qty, SUM(price * qty) AS revenue
    FROM order_items
    GROUP BY product_id, name
    ORDER BY revenue DESC
    LIMIT 8
  `).all();

  const byCategory = db.prepare(`
    SELECT COALESCE(p.category, 'Discontinued') AS category, SUM(oi.price * oi.qty) AS revenue, SUM(oi.qty) AS unitsSold
    FROM order_items oi
    LEFT JOIN products p ON p.id = oi.product_id
    GROUP BY category
    ORDER BY revenue DESC
  `).all();

  res.json({ totalRevenue, totalOrders, avgOrderValue, trend, topProducts, byCategory });
});

export default router;
