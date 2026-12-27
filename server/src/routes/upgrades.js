import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const UPGRADES = {
  click_plus_1: { id: "click_plus_1", name: "+1 Click", cost: 25, bonus: 1 },
  click_plus_2: { id: "click_plus_2", name: "+2 Click", cost: 100, bonus: 2 },
  click_plus_5: { id: "click_plus_5", name: "+5 Click", cost: 350, bonus: 5 },
};

router.post("/buy", requireAuth, async (req, res) => {
  const { upgradeId } = req.body ?? {};
  const upgrade = UPGRADES[upgradeId];

  if (!upgrade) {
    return res.status(400).json({ error: "Invalid upgrade" });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE users
       SET clicks = clicks - $1,
           upgrades = COALESCE(upgrades, '[]'::jsonb) || jsonb_build_array($2::text)
       WHERE id = $3
         AND clicks >= $1
         AND NOT (COALESCE(upgrades, '[]'::jsonb) ? $2::text)
       RETURNING id, username, clicks, upgrades`,
      [upgrade.cost, upgrade.id, req.user.id]
    );

    if (!rows[0]) {
      return res
        .status(400)
        .json({ error: "Not enough clicks or already owned" });
    }

    return res.json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
