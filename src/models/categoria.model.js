import { pool } from '../config/db.js';

export async function findAll() {
  const [rows] = await pool.execute('SELECT id, nombre FROM categorias ORDER BY nombre ASC');
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.execute('SELECT id, nombre FROM categorias WHERE id = ? LIMIT 1', [id]);
  return rows[0] ?? null;
}

export async function findByNombre(nombre, idActual = null) {
  const [rows] = await pool.execute(
    'SELECT id, nombre FROM categorias WHERE nombre = ? AND id <> ? LIMIT 1',
    [nombre, idActual ?? 0],
  );
  return rows[0] ?? null;
}

export async function contarProductos(id) {
  const [rows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM productos WHERE categoria_id = ?',
    [id],
  );
  return Number(rows[0].total);
}

export async function create(nombre) {
  const [result] = await pool.execute('INSERT INTO categorias (nombre) VALUES (?)', [nombre]);
  return findById(result.insertId);
}

export async function update(id, nombre) {
  const [result] = await pool.execute('UPDATE categorias SET nombre = ? WHERE id = ?', [nombre, id]);
  return result.affectedRows > 0 ? findById(id) : null;
}

export async function remove(id) {
  const [result] = await pool.execute('DELETE FROM categorias WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
