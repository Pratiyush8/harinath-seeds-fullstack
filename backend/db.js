import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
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

    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('super_admin','staff_admin')),
      created_by TEXT REFERENCES admins(id),
      active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id TEXT NOT NULL,
      admin_name TEXT NOT NULL,
      admin_role TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT,
      target_id TEXT,
      details TEXT,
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

  // Migration: recycle-bin support (soft delete) on products, categories, offers.
  for (const table of ["products", "categories", "offers"]) {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name);
    if (!cols.includes("deleted_at")) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN deleted_at INTEGER`);
    }
    if (!cols.includes("deleted_by")) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN deleted_by TEXT`);
    }
  }
}

// Ensure at least one Super Admin account exists. On a fresh install, or a DB
// upgraded from the old single-shared-password admin login, this seeds one
// Super Admin from ADMIN_EMAIL/ADMIN_PASSWORD so the existing password keeps
// working — just paired with an email now.
export function ensureBootstrapAdmin() {
  const count = db.prepare("SELECT COUNT(*) AS c FROM admins").get().c;
  if (count > 0) return;

  const email = (process.env.ADMIN_EMAIL || "admin@harinathseeds.com").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "harinath@admin123";
  db.prepare(`
    INSERT INTO admins (id, name, email, password_hash, role, created_by, active, created_at)
    VALUES (@id, @name, @email, @password_hash, @role, NULL, 1, @created_at)
  `).run({
    id: "ADM" + nanoid(10),
    name: "Super Admin",
    email,
    password_hash: bcrypt.hashSync(password, 10),
    role: "super_admin",
    created_at: Date.now()
  });
  console.log(`🔑 Bootstrap Super Admin created — log in with email "${email}" and your ADMIN_PASSWORD.`);
}

export default db;
