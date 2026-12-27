import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export function testDbConnection() {
  return pool
    .query('SELECT NOW()')
    .then(() => console.log('Połączono z Neon PostgreSQL'))
    .catch((err) => console.error('Błąd połączenia z bazą:', err));
}
