import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";

import { pool } from "./db.js";
import { register, login, logout, me, requireAuth } from "./auth.js";
import { listApps, createApp, updateApp, deleteApp } from "./apps.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

const corsOptions = {
  origin: /^http:\/\/127\.0\.0\.1:\d+$/,
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("select 1 as ok");
    res.json({ ok: true, db: result.rows[0].ok });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post("/api/auth/register", register);
app.post("/api/auth/login", login);
app.post("/api/auth/logout", logout);
app.get("/api/auth/me", requireAuth, me);

app.get("/api/apps", requireAuth, listApps);
app.post("/api/apps", requireAuth, createApp);
app.patch("/api/apps/:id", requireAuth, updateApp);
app.delete("/api/apps/:id", requireAuth, deleteApp);

const PORT = process.env.PORT || 3000;
app.listen(PORT, "127.0.0.1", () => {
  console.log(`Server running on http://127.0.0.1:${PORT}`);
});
