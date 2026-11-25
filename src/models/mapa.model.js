import { pool } from '../config/db.js';

export async function findMapa() {
  const [rows] = await pool.execute(`
    SELECT
      pa.id AS pasillo_id,
      pa.numero_pasillo,
      pa.nombre_seccion,
      pa.fila_grid,
      pa.col_grid,
      t.id AS tramo_id,
      t.numero_metro,
      t.lado,
      mt.metros AS tramo_metros,
      m.id AS modulo_id,
      m.nivel_altura,
      m.capacidad_max,
      us.id AS ubicacion_id,
      us.cantidad_actual,
      us.stock_minimo,
      p.id AS producto_id,
      p.sku,
      p.nombre AS producto_nombre,
      p.metros_asignados,
      CASE WHEN us.cantidad_actual <= us.stock_minimo THEN 1 ELSE 0 END AS alerta_stock_minimo
    FROM pasillos pa
    LEFT JOIN tramos_metro t ON t.pasillo_id = pa.id
    LEFT JOIN metros_tramos mt ON mt.tramo_id = t.id
    LEFT JOIN modulos_gondola m ON m.tramo_id = t.id
    LEFT JOIN ubicacion_stock_sala us ON us.modulo_id = m.id
    LEFT JOIN productos p ON p.id = us.producto_id
    ORDER BY pa.numero_pasillo, t.numero_metro, t.lado, m.nivel_altura, p.nombre
  `);
  return rows;
}
