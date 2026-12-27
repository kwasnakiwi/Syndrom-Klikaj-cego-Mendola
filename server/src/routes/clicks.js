import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/', requireAuth, async (req, res) => {
  const delta = Number(req.body.delta);

  if (!Number.isInteger(delta) || delta < 0 || delta > 1000) {
    return res.status(400).json({ error: 'Niepoprawna liczba kliknięć' });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE users
       SET clicks = clicks + $1
       WHERE id = $2
       RETURNING id, username, clicks`,
      [delta, req.user.id]
    );

    if (!rows[0]) {
      return res.status(404).json({ error: 'Nie znaleziono użytkownika' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Błąd serwera' });
  }
});

export default router;
