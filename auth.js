import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { pool } from "./db.js";

const JWT_COOKIE_NAME = "auth_token";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function setAuthCookie(res, token) {
  res.cookie(JWT_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function requireAuth(req, res, next) {
  const token = req.cookies[JWT_COOKIE_NAME];
  if (!token) return res.status(401).json({ ok: false, error: "Not logged in" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ ok: false, error: "Invalid token" });
  }
}

export async function register(req, res) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: "Invalid input" });

  const { name, email, password } = parsed.data;

  const existing = await pool.query("select id from users where email=$1", [email]);
  if (existing.rows.length) return res.status(409).json({ ok: false, error: "Email already used" });

  const passwordHash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    "insert into users (name, email, password_hash) values ($1,$2,$3) returning id, name, email",
    [name, email, passwordHash]
  );

  const user = result.rows[0];
  const token = signToken({ userId: user.id, email: user.email });
  setAuthCookie(res, token);

  res.json({ ok: true, user });
}

export async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: "Invalid input" });

  const { email, password } = parsed.data;

  const result = await pool.query(
    "select id, name, email, password_hash from users where email=$1",
    [email]
  );

  const user = result.rows[0];
  if (!user) return res.status(401).json({ ok: false, error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ ok: false, error: "Invalid credentials" });

  const token = signToken({ userId: user.id, email: user.email });
  setAuthCookie(res, token);

  res.json({ ok: true, user: { id: user.id, name: user.name, email: user.email } });
}

export function logout(req, res) {
  res.clearCookie(JWT_COOKIE_NAME);
  res.json({ ok: true });
}

export async function me(req, res) {
  const { userId } = req.user;
  const result = await pool.query("select id, name, email from users where id=$1", [userId]);
  res.json({ ok: true, user: result.rows[0] });
}
