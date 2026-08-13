import { Router } from "express";
import db from "../db.js";
import { requireAdmin, optionalAdmin, requireCustomer } from "../middleware/auth.js";
import { orderRowToJSON, calcShipping, calcCOD, genOrderId, ORDER_STAGES } from "../utils/helpers.js";
import { logActivity } from "../utils/activity.js";

const router = Router();

const PHONE_RE = /^[0-9]{10}$/;
const PINCODE_RE = /^[0-9]{6}$/;

// Create a new order — a customer must be logged in to buy.
router.post("/", requireCustomer, (req, res) => {
  const b = req.body || {};
  const c = b.customer || {};
  const items = Array.isArray(b.items) ? b.items : [];

  if (!c.name || !c.phone || !c.address || !c.city || !c.state || !c.pincode) {
    return res.status(400).json({ error: "Please fill in all required delivery details." });
  }
  if (!PHONE_RE.test(c.phone)) return res.status(400).json({ error: "Enter a valid 10-digit phone number." });
  if (!PINCODE_RE.test(c.pincode)) return res.status(400).json({ error: "Enter a valid 6-digit pincode." });
  if (items.length === 0) return res.status(400).json({ error: "Your cart is empty." });
  if (!["cod", "online"].includes(b.paymentMethod)) return res.status(400).json({ error: "Invalid payment method." });

  try {
    const order = db.transaction(() => {
      const getProduct = db.prepare("SELECT * FROM products WHERE id = ?");
      const updateStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");
      let subtotal = 0;
      const preparedItems = [];

      for (const it of items) {
        const p = getProduct.get(it.productId);
        if (!p) throw new HttpError(400, `A seed in your cart is no longer available.`);
        const qty = Number(it.qty) || 0;
        if (qty <= 0) throw new HttpError(400, `Invalid quantity for ${p.name}.`);
        if (qty > p.stock) throw new HttpError(409, `Only ${p.stock} pack(s) of ${p.name} left in stock.`);
        subtotal += p.price * qty;
        preparedItems.push({ product: p, qty });
      }

      const shipping = calcShipping(subtotal, c.state);
      const codFee = calcCOD(subtotal, b.paymentMethod);
      const total = subtotal + shipping + codFee;
      const orderId = genOrderId();

      db.prepare(`
        INSERT INTO orders (id, date, customer_id, customer_name, customer_phone, customer_email, customer_address,
          customer_city, customer_state, customer_pincode, subtotal, shipping, cod_fee, total,
          payment_method, payment_status, status)
        VALUES (@id, @date, @customer_id, @name, @phone, @email, @address, @city, @state, @pincode, @subtotal,
          @shipping, @cod_fee, @total, @payment_method, @payment_status, @status)
      `).run({
        id: orderId, date: Date.now(),
        customer_id: req.customer.id,
        name: c.name.trim(), phone: c.phone.trim(), email: (c.email || "").trim(),
        address: c.address.trim(), city: c.city.trim(), state: c.state, pincode: c.pincode.trim(),
        subtotal, shipping, cod_fee: codFee, total,
        payment_method: b.paymentMethod,
        payment_status: b.paymentMethod === "online" ? "Paid (demo)" : "Pending on delivery",
        status: "Pending"
      });

      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, name, variety, pack_qty, pack_unit, price, qty)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const { product: p, qty } of preparedItems) {
        insertItem.run(orderId, p.id, p.name, p.variety, p.pack_qty, p.pack_unit, p.price, qty);
        updateStock.run(qty, p.id);
      }

      const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
      const orderItems = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId);
      return orderRowToJSON(row, orderItems);
    })();

    res.status(201).json(order);
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: err.message || "Could not place order." });
  }
});

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// List orders — admin only, with filters
router.get("/", requireAdmin, (req, res) => {
  const { q, status } = req.query;
  let sql = "SELECT * FROM orders WHERE 1=1";
  const params = [];
  if (status && status !== "All") { sql += " AND status = ?"; params.push(status); }
  if (q) {
    sql += " AND (id LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ?)";
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  sql += " ORDER BY date DESC";
  const rows = db.prepare(sql).all(...params);
  const getItems = db.prepare("SELECT * FROM order_items WHERE order_id = ?");
  res.json(rows.map(r => orderRowToJSON(r, getItems.all(r.id))));
});

// List the logged-in customer's own order history
router.get("/mine", requireCustomer, (req, res) => {
  const rows = db.prepare("SELECT * FROM orders WHERE customer_id = ? ORDER BY date DESC").all(req.customer.id);
  const getItems = db.prepare("SELECT * FROM order_items WHERE order_id = ?");
  res.json(rows.map(r => orderRowToJSON(r, getItems.all(r.id))));
});

// Get single order — public if phone matches, or admin token
router.get("/:id", optionalAdmin, (req, res) => {
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "No matching order found." });
  if (!req.admin) {
    const phone = req.query.phone;
    if (!phone || phone !== row.customer_phone) {
      return res.status(403).json({ error: "Order ID and phone number do not match our records." });
    }
  }
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(row.id);
  res.json(orderRowToJSON(row, items));
});

// Update order status — admin only
router.patch("/:id/status", requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!ORDER_STAGES.concat(["Cancelled"]).includes(status)) {
    return res.status(400).json({ error: "Invalid status value." });
  }
  const result = db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Order not found." });
  logActivity(req.admin, "order.status_update", "order", req.params.id, { status });
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(row.id);
  res.json(orderRowToJSON(row, items));
});

export default router;
