import { pool } from '../config/db.js';

const UBICACION_COLUMNAS = `
  us.id,
  us.producto_id,
  us.modulo_id,
  us.cantidad_actual,
  us.stock_minimo,
  m.nivel_altura,
  m.capacidad_max,
  t.id AS tramo_id,
  t.numero_metro,
  t.lado,
  mt.metros AS tramo_metros,
  pa.id AS pasillo_id,
  pa.numero_pasillo,
  pa.nombre_seccion,
  pa.fila_grid,
  pa.col_grid,
  CASE WHEN us.cantidad_actual <= us.stock_minimo THEN 1 ELSE 0 END AS alerta_stock_minimo
`;

const UBICACION_JOINS = `
  FROM ubicacion_stock_sala us
  JOIN modulos_gondola m ON m.id = us.modulo_id
  JOIN tramos_metro t ON t.id = m.tramo_id
  LEFT JOIN metros_tramos mt ON mt.tramo_id = t.id
  JOIN pasillos pa ON pa.id = t.pasillo_id
`;

const UBICACION_ORDEN = ' ORDER BY pa.numero_pasillo, t.numero_metro, t.lado, m.nivel_altura';

export async function findByProductoIds(productoIds) {
  if (!productoIds.length) return [];
  const placeholders = productoIds.map(() => '?').join(', ');
  const [rows] = await pool.execute(
    `SELECT ${UBICACION_COLUMNAS} ${UBICACION_JOINS}
     WHERE us.producto_id IN (${placeholders}) ${UBICACION_ORDEN}`,
    productoIds,
  );
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT ${UBICACION_COLUMNAS} ${UBICACION_JOINS} WHERE us.id = ? LIMIT 1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function findByProductoId(productoId, id) {
  const [rows] = await pool.execute(
    `SELECT ${UBICACION_COLUMNAS} ${UBICACION_JOINS}
     WHERE us.id = ? AND us.producto_id = ? LIMIT 1`,
    [id, productoId],
  );
  return rows[0] ?? null;
}

export async function create(productoId, { moduloId, cantidadActual, stockMinimo }) {
  const [result] = await pool.execute(
    'INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo) VALUES (?, ?, ?, ?)',
    [productoId, moduloId, cantidadActual, stockMinimo],
  );
  return findById(result.insertId);
}

export async function update(id, { moduloId, cantidadActual, stockMinimo }) {
  const [result] = await pool.execute(
    'UPDATE ubicacion_stock_sala SET modulo_id = ?, cantidad_actual = ?, stock_minimo = ? WHERE id = ?',
    [moduloId, cantidadActual, stockMinimo, id],
  );
  return result.affectedRows > 0 ? findById(id) : null;
}

export async function remove(id) {
  const [result] = await pool.execute('DELETE FROM ubicacion_stock_sala WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
