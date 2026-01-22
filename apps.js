import { z } from "zod";
import { pool } from "./db.js";

const createSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  status: z.enum(["Applied", "Interview", "Rejected", "Offer"]).default("Applied"),
  link: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
  applied_at: z.string().optional().or(z.literal("")),
});

const patchSchema = z.object({
  company: z.string().min(1).optional(),
  role: z.string().min(1).optional(),
  status: z.enum(["Applied", "Interview", "Rejected", "Offer"]).optional(),
  link: z.string().url().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
  applied_at: z.string().optional().or(z.literal("")),
});

export async function listApps(req, res) {
  const userId = req.user.userId;

  const result = await pool.query(
    `select id, company, role, status, link, notes, applied_at, created_at
     from applications
     where user_id=$1
     order by created_at desc`,
    [userId]
  );

  res.json({ ok: true, applications: result.rows });
}

export async function createApp(req, res) {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: "Invalid input" });

  const userId = req.user.userId;
  const { company, role, status, link, notes, applied_at } = parsed.data;

  const result = await pool.query(
    `insert into applications (user_id, company, role, status, link, notes, applied_at)
     values ($1,$2,$3,$4,$5,$6,$7)
     returning id, company, role, status, link, notes, applied_at, created_at`,
    [userId, company, role, status, link || null, notes || null, applied_at || null]
  );

  res.status(201).json({ ok: true, application: result.rows[0] });
}

export async function updateApp(req, res) {
  const userId = req.user.userId;
  const id = req.params.id;

  const parsed = patchSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: "Invalid input" });

  const fields = parsed.data;

  const sets = [];
  const values = [userId, id];
  let idx = 3;

  for (const [key, val] of Object.entries(fields)) {
    sets.push(`${key}=$${idx++}`);
    values.push(val === "" ? null : val);
  }

  if (sets.length === 0) {
    return res.status(400).json({ ok: false, error: "No fields to update" });
  }

  const sql = `
    update applications
    set ${sets.join(", ")}
    where user_id=$1 and id=$2
    returning id, company, role, status, link, notes, applied_at, created_at
  `;

  const result = await pool.query(sql, values);

  if (result.rows.length === 0) {
    return res.status(404).json({ ok: false, error: "Not found" });
  }

  res.json({ ok: true, application: result.rows[0] });
}

export async function deleteApp(req, res) {
  const userId = req.user.userId;
  const id = req.params.id;

  const result = await pool.query(
    `delete from applications where user_id=$1 and id=$2 returning id`,
    [userId, id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ ok: false, error: "Not found" });
  }

  res.json({ ok: true });
}
  