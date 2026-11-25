import { pool } from '../config/db.js';

export async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, pasillo_id, numero_metro, lado FROM tramos_metro WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] ?? null;
}

export async function updateMetros(id, metros) {
  await pool.execute(
    `INSERT INTO metros_tramos (tramo_id, metros) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE metros = VALUES(metros)`,
    [id, metros],
  );
}
