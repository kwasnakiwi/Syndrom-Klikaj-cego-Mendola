import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const DEFAULT_SETTINGS = { effectsVolume: 0.6 };

router.get("/", requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT settings FROM users WHERE id = $1",
      [req.user.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ ...DEFAULT_SETTINGS, ...(rows[0].settings ?? {}) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.put("/", requireAuth, async (req, res) => {
  const rawVolume = Number(req.body?.effectsVolume);
  if (Number.isNaN(rawVolume)) {
    return res.status(400).json({ error: "Invalid volume" });
  }
  const effectsVolume = Math.min(1, Math.max(0, rawVolume));

  try {
    const { rows } = await pool.query(
      `UPDATE users
       SET settings = COALESCE(settings, '{}'::jsonb) || jsonb_build_object('effectsVolume', $1::numeric)
       WHERE id = $2
       RETURNING settings`,
      [effectsVolume, req.user.id]
    );

    if (!rows[0]) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ ...DEFAULT_SETTINGS, ...(rows[0].settings ?? {}) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
