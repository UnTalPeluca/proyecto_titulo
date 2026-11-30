INSERT INTO pasillos (numero_pasillo, nombre_seccion, fila_grid, col_grid)
SELECT 17, 'Lácteos · Frigoríficos - Fondo', 10, 1
WHERE NOT EXISTS (SELECT 1 FROM pasillos WHERE numero_pasillo = 17);

INSERT INTO pasillos (numero_pasillo, nombre_seccion, fila_grid, col_grid)
SELECT 18, 'Congelados · Cámaras - Fondo', 10, 2
WHERE NOT EXISTS (SELECT 1 FROM pasillos WHERE numero_pasillo = 18);

INSERT INTO pasillos (numero_pasillo, nombre_seccion, fila_grid, col_grid)
SELECT 19, 'Carnes y Pescados · Mostrador - Fondo', 10, 3
WHERE NOT EXISTS (SELECT 1 FROM pasillos WHERE numero_pasillo = 19);

INSERT INTO pasillos (numero_pasillo, nombre_seccion, fila_grid, col_grid)
SELECT 20, 'Panadería · Hornos - Fondo', 10, 4
WHERE NOT EXISTS (SELECT 1 FROM pasillos WHERE numero_pasillo = 20);

INSERT INTO pasillos (numero_pasillo, nombre_seccion, fila_grid, col_grid)
SELECT 21, 'Frutas y Verduras · Perímetro', 11, 1
WHERE NOT EXISTS (SELECT 1 FROM pasillos WHERE numero_pasillo = 21);

INSERT INTO pasillos (numero_pasillo, nombre_seccion, fila_grid, col_grid)
SELECT 22, 'Limpieza y Hogar · Perímetro', 11, 2
WHERE NOT EXISTS (SELECT 1 FROM pasillos WHERE numero_pasillo = 22);

INSERT INTO tramos_metro (pasillo_id, numero_metro, lado)
SELECT p.id, n.numero_metro, 'izquierda'
FROM pasillos p
CROSS JOIN (
  SELECT 1 AS numero_metro
  UNION ALL SELECT 2
  UNION ALL SELECT 3
  UNION ALL SELECT 4
) n
WHERE p.numero_pasillo BETWEEN 17 AND 22
  AND NOT EXISTS (
    SELECT 1 FROM (SELECT pasillo_id, numero_metro, lado FROM tramos_metro) t
    WHERE t.pasillo_id = p.id
      AND t.numero_metro = n.numero_metro
      AND t.lado = 'izquierda'
  );

INSERT INTO metros_tramos (tramo_id, metros)
SELECT t.id, 1.5
FROM tramos_metro t
JOIN pasillos p ON p.id = t.pasillo_id
WHERE p.numero_pasillo BETWEEN 17 AND 22
  AND t.lado = 'izquierda'
  AND NOT EXISTS (SELECT 1 FROM (SELECT tramo_id FROM metros_tramos) mt WHERE mt.tramo_id = t.id);

INSERT INTO modulos_gondola (tramo_id, nivel_altura, capacidad_max)
SELECT t.id, n.nivel_altura, CASE n.nivel_altura WHEN 1 THEN 60 WHEN 2 THEN 45 ELSE 30 END
FROM tramos_metro t
JOIN pasillos p ON p.id = t.pasillo_id
CROSS JOIN (
  SELECT 1 AS nivel_altura
  UNION ALL SELECT 2
  UNION ALL SELECT 3
) n
WHERE p.numero_pasillo BETWEEN 17 AND 22
  AND t.lado = 'izquierda'
  AND NOT EXISTS (
    SELECT 1 FROM (SELECT tramo_id, nivel_altura FROM modulos_gondola) m
    WHERE m.tramo_id = t.id AND m.nivel_altura = n.nivel_altura
  );

INSERT INTO productos (sku, nombre, precio, categoria_id)
SELECT 'CON-001', 'Helado de vainilla 1 L', 4590.00, 8
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE sku = 'CON-001');

INSERT INTO productos (sku, nombre, precio, categoria_id)
SELECT 'CON-002', 'Verduras congeladas 1 kg', 3290.00, 8
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE sku = 'CON-002');

INSERT INTO productos (sku, nombre, precio, categoria_id)
SELECT 'CAR-001', 'Pollo entero (kg)', 5290.00, 4
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE sku = 'CAR-001');

INSERT INTO productos (sku, nombre, precio, categoria_id)
SELECT 'PES-001', 'Salmón fresco (kg)', 11990.00, 4
WHERE NOT EXISTS (SELECT 1 FROM productos WHERE sku = 'PES-001');

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 34, 15
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 17
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 1 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 1
WHERE pr.sku = 'LAC-001'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 7, 10
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 17
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 2 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 2
WHERE pr.sku = 'LAC-003'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 0, 8
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 17
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 3 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 3
WHERE pr.sku = 'LAC-004'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 26, 10
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 18
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 1 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 1
WHERE pr.sku = 'CON-001'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 5, 8
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 18
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 2 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 2
WHERE pr.sku = 'CON-002'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 18, 8
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 19
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 1 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 1
WHERE pr.sku = 'CAR-001'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 0, 6
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 19
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 2 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 2
WHERE pr.sku = 'PES-001'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 24, 10
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 20
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 1 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 1
WHERE pr.sku = 'PAN-001'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 4, 8
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 20
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 2 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 2
WHERE pr.sku = 'PAN-002'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 42, 12
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 21
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 1 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 1
WHERE pr.sku = 'FRV-001'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 10, 10
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 21
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 2 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 2
WHERE pr.sku = 'FRV-003'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 22, 8
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 22
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 1 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 1
WHERE pr.sku = 'LIM-001'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);

INSERT INTO ubicacion_stock_sala (producto_id, modulo_id, cantidad_actual, stock_minimo)
SELECT pr.id, m.id, 0, 5
FROM productos pr
JOIN pasillos p ON p.numero_pasillo = 22
JOIN tramos_metro t ON t.pasillo_id = p.id AND t.numero_metro = 2 AND t.lado = 'izquierda'
JOIN modulos_gondola m ON m.tramo_id = t.id AND m.nivel_altura = 2
WHERE pr.sku = 'LIM-002'
  AND NOT EXISTS (SELECT 1 FROM (SELECT producto_id, modulo_id FROM ubicacion_stock_sala) us WHERE us.producto_id = pr.id AND us.modulo_id = m.id);
