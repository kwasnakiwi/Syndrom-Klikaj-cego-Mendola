import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { signToken } from '../utils/token.js';

const router = Router();

router.post('/register', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  if (username.length < 3 || username.length > 32 || password.length < 4) {
    return res.status(400).json({ error: 'Nickname 3-32 signs, password min. 4 signs' });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (username, password_hash)
       VALUES ($1, $2)
       RETURNING id, username, clicks, upgrades`,
      [username, hash]
    );
    const row = rows[0];
    const user = {
      id: row.id,
      username: row.username,
      clicks: row.clicks,
      upgrades: Array.isArray(row.upgrades) ? row.upgrades : [],
    };
    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'There is account with this nickname' });
    }
    res.status(500).json({ error: 'Błąd serwera' });
  }
});

router.post('/login', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  const { rows } = await pool.query(
    'SELECT id, username, password_hash, clicks, upgrades FROM users WHERE username = $1',
    [username]
  );
  const user = rows[0];
  if (!user) {
    return res.status(401).json({ error: 'Invalid nickname or password' });
  }

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'Invalid nickname or password' });
  }

  const safeUser = {
    id: user.id,
    username: user.username,
    clicks: user.clicks,
    upgrades: Array.isArray(user.upgrades) ? user.upgrades : [],
  };
  res.json({ token: signToken(safeUser), user: safeUser });
});

export default router;
