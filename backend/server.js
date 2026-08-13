import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import "dotenv/config";

import { initSchema } from "./db.js";
import productsRouter from "./routes/products.js";
import categoriesRouter from "./routes/categories.js";
import ordersRouter from "./routes/orders.js";
import authRouter from "./routes/auth.js";
import statsRouter from "./routes/stats.js";
import customersRouter from "./routes/customers.js";
import offersRouter from "./routes/offers.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

initSchema();

const app = express();
const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map(s => s.trim())
  : "http://localhost:5173";

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true, service: "harinath-seeds-api" }));

// Friendly landing page — this deployment is an API-only backend; the storefront lives elsewhere.
app.get("/", (req, res) => {
  res.json({
    service: "harinath-seeds-api",
    message: "This is the Harinath Seeds backend API. There's no UI here — the storefront runs separately.",
    health: "/api/health",
    sampleEndpoints: ["/api/products", "/api/categories", "/api/stats"]
  });
});

app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/stats", statsRouter);
app.use("/api/customers", customersRouter);
app.use("/api/offers", offersRouter);

// Optional: serve the built React frontend in production
// (run `npm run build` in /frontend first, which outputs to /frontend/dist)
const frontendDist = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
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
