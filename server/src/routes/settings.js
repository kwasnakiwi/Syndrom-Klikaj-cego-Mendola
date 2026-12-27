import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const DEFAULT_SETTINGS = {
  effectsVolume: 0.6,
  backgroundMusicVolume: 0.3,
};

function clampVolume(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return null;
  return Math.min(1, Math.max(0, num));
}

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
  const patch = {};

  if (req.body?.effectsVolume !== undefined) {
    const effectsVolume = clampVolume(req.body.effectsVolume);
    if (effectsVolume === null) {
      return res.status(400).json({ error: "Invalid effectsVolume" });
    }
    patch.effectsVolume = effectsVolume;
  }

  if (req.body?.backgroundMusicVolume !== undefined) {
    const backgroundMusicVolume = clampVolume(req.body.backgroundMusicVolume);
    if (backgroundMusicVolume === null) {
      return res.status(400).json({ error: "Invalid backgroundMusicVolume" });
    }
    patch.backgroundMusicVolume = backgroundMusicVolume;
  }

  if (Object.keys(patch).length === 0) {
    return res.status(400).json({ error: "No valid settings provided" });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE users
       SET settings = COALESCE(settings, '{}'::jsonb) || $1::jsonb
       WHERE id = $2
       RETURNING settings`,
      [JSON.stringify(patch), req.user.id]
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
