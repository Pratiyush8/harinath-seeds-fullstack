import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import "dotenv/config";

import { initSchema, ensureBootstrapAdmin } from "./db.js";
import productsRouter from "./routes/products.js";
import categoriesRouter from "./routes/categories.js";
import ordersRouter from "./routes/orders.js";
import authRouter from "./routes/auth.js";
import statsRouter from "./routes/stats.js";
import customersRouter from "./routes/customers.js";
import offersRouter from "./routes/offers.js";
import adminsRouter from "./routes/admins.js";
import activityRouter from "./routes/activity.js";
import recycleBinRouter from "./routes/recycleBin.js";
import { requireSuperAdmin } from "./middleware/auth.js";
import { UPLOADS_DIR } from "./middleware/upload.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

initSchema();
ensureBootstrapAdmin();

const app = express();
const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map(s => s.trim())
  : "http://localhost:5173";

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());
app.use("/uploads", express.static(UPLOADS_DIR));

app.get("/api/health", (req, res) => res.json({ ok: true, service: "harinath-seeds-api" }));

// Single-platform deploy: if the frontend has been built into frontend/dist,
// this same process serves it directly at "/" — no separate frontend host
// needed. Only fall back to redirecting browsers to a separately hosted
// storefront when running as a standalone API (no dist folder present).
const frontendDist = path.join(__dirname, "..", "frontend", "dist");
const hasBuiltFrontend = fs.existsSync(frontendDist);

if (!hasBuiltFrontend) {
  const STOREFRONT_URL = process.env.STOREFRONT_URL || "https://harinath-seeds-frontend.vercel.app";
  app.get("/", (req, res) => res.redirect(302, STOREFRONT_URL));
}

app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/stats", statsRouter);
app.use("/api/customers", customersRouter);
app.use("/api/offers", offersRouter);
app.use("/api/admin/accounts", adminsRouter);
app.use("/api/admin/activity", activityRouter);
app.use("/api/admin/recycle-bin", recycleBinRouter);

// Super Admin-only: download the raw SQLite database file for local inspection
// (e.g. in DB Browser for SQLite). Temporary convenience for testing.
app.get("/api/admin/db-export", requireSuperAdmin, (req, res) => {
  const dbPath = path.resolve(process.env.DB_PATH || "./harinath.db");
  if (!fs.existsSync(dbPath)) return res.status(404).json({ error: "Database file not found." });
  res.download(dbPath, "harinath.db");
});

// Serve the built React frontend (run `npm run build` in /frontend first,
// which outputs to /frontend/dist) — same process, same port as the API.
if (hasBuiltFrontend) {
  app.use(express.static(frontendDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) return next();
    res.sendFile(path.join(frontendDist, "index.html"));
  });
}

app.use((req, res) => res.status(404).json({ error: "Not found." }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

app.listen(PORT, () => {
  console.log(`🌱 Harinath Seeds API running at http://localhost:${PORT}`);
});
