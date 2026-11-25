const STOCK_COLUMNAS = `
  us.id,
  us.producto_id,
  us.modulo_id,
  us.cantidad_actual,
  us.stock_minimo,
  m.capacidad_max,
  m.nivel_altura,
  t.numero_metro,
  t.lado,
  pa.numero_pasillo,
  pa.nombre_seccion,
  p.sku,
  p.nombre AS producto_nombre
`;

export async function findForUpdate(connection, id) {
  const [rows] = await connection.execute(`
    SELECT ${STOCK_COLUMNAS}
    FROM ubicacion_stock_sala us
    JOIN modulos_gondola m ON m.id = us.modulo_id
    JOIN tramos_metro t ON t.id = m.tramo_id
    JOIN pasillos pa ON pa.id = t.pasillo_id
    JOIN productos p ON p.id = us.producto_id
    WHERE us.id = ?
    FOR UPDATE`,
  [id]);
  return rows[0] ?? null;
}

export async function updateCantidad(connection, id, cantidad) {
  const [result] = await connection.execute(
    'UPDATE ubicacion_stock_sala SET cantidad_actual = ? WHERE id = ?',
    [cantidad, id],
  );
  return result.affectedRows > 0;
}
