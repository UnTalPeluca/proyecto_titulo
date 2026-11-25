import { pool } from '../config/db.js';

const PRODUCTO_COLUMNAS = 'p.id, p.sku, p.nombre, p.precio, p.categoria_id, p.metros_asignados, c.nombre AS categoria_nombre';

export async function findAll({ q, nombre, sku, categoriaId, limit, offset }) {
  const conditions = [];
  const values = [];

  if (q) {
    const like = `%${q}%`;
    conditions.push('(p.nombre LIKE ? OR p.sku LIKE ?)');
    values.push(like, like);
  }
  if (nombre) {
    conditions.push('p.nombre LIKE ?');
    values.push(`%${nombre}%`);
  }
  if (sku) {
    conditions.push('p.sku LIKE ?');
    values.push(`%${sku}%`);
  }
  if (categoriaId) {
    conditions.push('p.categoria_id = ?');
    values.push(categoriaId);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.execute(
    `SELECT ${PRODUCTO_COLUMNAS}
     FROM productos p
     JOIN categorias c ON c.id = p.categoria_id
     ${where}
     ORDER BY p.nombre ASC
     LIMIT ? OFFSET ?`,
    [...values, limit, offset],
  );
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT ${PRODUCTO_COLUMNAS}
     FROM productos p
     JOIN categorias c ON c.id = p.categoria_id
     WHERE p.id = ? LIMIT 1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function findCategoriaById(id) {
  const [rows] = await pool.execute('SELECT id, nombre FROM categorias WHERE id = ? LIMIT 1', [id]);
  return rows[0] ?? null;
}

export async function findModuloById(id) {
  const [rows] = await pool.execute(
    'SELECT id, tramo_id, nivel_altura, capacidad_max FROM modulos_gondola WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] ?? null;
}

export async function create({ sku, nombre, precio, categoriaId }) {
  const [result] = await pool.execute(
    'INSERT INTO productos (sku, nombre, precio, categoria_id) VALUES (?, ?, ?, ?)',
    [sku, nombre, precio, categoriaId],
  );
  return findById(result.insertId);
}

export async function update(id, { sku, nombre, precio, categoriaId }) {
  const [result] = await pool.execute(
    'UPDATE productos SET sku = ?, nombre = ?, precio = ?, categoria_id = ? WHERE id = ?',
    [sku, nombre, precio, categoriaId, id],
  );
  return result.affectedRows > 0 ? findById(id) : null;
}

export async function updateMetros(id, metrosAsignados) {
  const [result] = await pool.execute(
    'UPDATE productos SET metros_asignados = ? WHERE id = ?',
    [metrosAsignados, id],
  );
  return result.affectedRows > 0;
}

export async function remove(id) {
  const [result] = await pool.execute('DELETE FROM productos WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
