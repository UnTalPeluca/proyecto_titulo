import { pool } from '../config/db.js';

const COLUMNAS = `mp.id, mp.bloque, mp.producto_id, mp.motivo, p.sku AS productoSku, p.nombre AS productoNombre`;

export const listar = async () => {
  const [filas] = await pool.execute(
    `SELECT ${COLUMNAS} FROM monopallets_pasillo mp
     INNER JOIN productos p ON p.id = mp.producto_id
     ORDER BY mp.bloque`,
  );
  return filas;
};

export const obtenerPorBloque = async (bloque) => {
  const [filas] = await pool.execute(
    `SELECT ${COLUMNAS} FROM monopallets_pasillo mp
     INNER JOIN productos p ON p.id = mp.producto_id
     WHERE mp.bloque = ?`,
    [bloque],
  );
  return filas[0] ?? null;
};

export const productoExiste = async (productoId) => {
  const [filas] = await pool.execute('SELECT id FROM productos WHERE id = ?', [productoId]);
  return filas.length > 0;
};

export const guardar = async ({ bloque, productoId, motivo }) => {
  const [resultado] = await pool.execute(
    `INSERT INTO monopallets_pasillo (bloque, producto_id, motivo) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE producto_id = VALUES(producto_id), motivo = VALUES(motivo)`,
    [bloque, productoId, motivo],
  );
  return resultado.affectedRows > 0;
};

export const eliminar = async (bloque) => {
  const [resultado] = await pool.execute('DELETE FROM monopallets_pasillo WHERE bloque = ?', [bloque]);
  return resultado.affectedRows > 0;
};
