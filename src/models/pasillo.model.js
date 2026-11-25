import { pool } from '../config/db.js';

export async function findAll() {
  const [rows] = await pool.execute(`
    SELECT id, numero_pasillo, nombre_seccion, fila_grid, col_grid
    FROM pasillos
    ORDER BY numero_pasillo ASC
  `);
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.execute(`
    SELECT id, numero_pasillo, nombre_seccion, fila_grid, col_grid
    FROM pasillos
    WHERE id = ? LIMIT 1
  `, [id]);
  return rows[0] ?? null;
}

export async function findByNumero(numero, idActual = null) {
  const [rows] = await pool.execute(
    'SELECT id, numero_pasillo FROM pasillos WHERE numero_pasillo = ? AND id <> ? LIMIT 1',
    [numero, idActual ?? 0],
  );
  return rows[0] ?? null;
}

export async function findByGrid(fila, columna, idActual = null) {
  const [rows] = await pool.execute(
    'SELECT id, fila_grid, col_grid FROM pasillos WHERE fila_grid = ? AND col_grid = ? AND id <> ? LIMIT 1',
    [fila, columna, idActual ?? 0],
  );
  return rows[0] ?? null;
}

export async function contarTramos(id) {
  const [rows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM tramos_metro WHERE pasillo_id = ?',
    [id],
  );
  return Number(rows[0].total);
}

export async function contarProductos(id) {
  const [rows] = await pool.execute(`
    SELECT COUNT(DISTINCT us.producto_id) AS total
    FROM ubicacion_stock_sala us
    JOIN modulos_gondola m ON m.id = us.modulo_id
    JOIN tramos_metro t ON t.id = m.tramo_id
    WHERE t.pasillo_id = ?
  `, [id]);
  return Number(rows[0].total);
}

export async function create({ numeroPasillo, nombreSeccion, filaGrid, colGrid }) {
  const [result] = await pool.execute(`
    INSERT INTO pasillos (numero_pasillo, nombre_seccion, fila_grid, col_grid)
    VALUES (?, ?, ?, ?)
  `, [numeroPasillo, nombreSeccion, filaGrid, colGrid]);
  return findById(result.insertId);
}

export async function update(id, { numeroPasillo, nombreSeccion, filaGrid, colGrid }) {
  const [result] = await pool.execute(`
    UPDATE pasillos
    SET numero_pasillo = ?, nombre_seccion = ?, fila_grid = ?, col_grid = ?
    WHERE id = ?
  `, [numeroPasillo, nombreSeccion, filaGrid, colGrid, id]);
  return result.affectedRows > 0 ? findById(id) : null;
}

export async function remove(id) {
  const [result] = await pool.execute('DELETE FROM pasillos WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
