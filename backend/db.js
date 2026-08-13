import Database from "better-sqlite3";
import "dotenv/config";

const dbPath = process.env.DB_PATH || "./harinath.db";
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      name TEXT PRIMARY KEY,
      icon TEXT DEFAULT '🌱'
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      variety TEXT NOT NULL,
      pack_qty INTEGER NOT NULL,
      pack_unit TEXT NOT NULL,
      price REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      sowing_season TEXT DEFAULT '',
      germination INTEGER,
      description TEXT DEFAULT '',
      badge TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT DEFAULT '',
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      date INTEGER NOT NULL,
      customer_id TEXT REFERENCES customers(id),
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT DEFAULT '',
      customer_address TEXT NOT NULL,
      customer_city TEXT NOT NULL,
      customer_state TEXT NOT NULL,
      customer_pincode TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping REAL NOT NULL,
      cod_fee REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending'
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      name TEXT NOT NULL,
      variety TEXT NOT NULL,
      pack_qty INTEGER NOT NULL,
      pack_unit TEXT NOT NULL,
      price REAL NOT NULL,
      qty INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      discount_percent REAL NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );
  `);

  // Migration: existing DBs created before customer accounts existed
  // won't have this column yet since CREATE TABLE IF NOT EXISTS is a no-op on them.
  const orderCols = db.prepare("PRAGMA table_info(orders)").all().map(c => c.name);
  if (!orderCols.includes("customer_id")) {
    db.exec("ALTER TABLE orders ADD COLUMN customer_id TEXT REFERENCES customers(id)");
  }

  // Migration: existing DBs created before the product catalogue went universal
  // (photos, non-seed agriculture products) won't have this column yet.
  const productCols = db.prepare("PRAGMA table_info(products)").all().map(c => c.name);
  if (!productCols.includes("image_url")) {
    db.exec("ALTER TABLE products ADD COLUMN image_url TEXT DEFAULT ''");
  }
}

export default db;
