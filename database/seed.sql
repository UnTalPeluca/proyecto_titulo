SET FOREIGN_KEY_CHECKS = 0;
DELETE FROM ubicacion_stock_sala;
DELETE FROM productos;
DELETE FROM categorias;
DELETE FROM modulos_gondola;
DELETE FROM tramos_metro;
DELETE FROM pasillos;
DELETE FROM usuarios;
SET FOREIGN_KEY_CHECKS = 1;

START TRANSACTION;

INSERT INTO usuarios (id, nombre, email, password_hash, rol) VALUES
(1, 'Ana García', 'admin@supermercado.local', '$2b$10$fCulShkdr3CvGvyc2kL9gujYl5UmnBeaP8Vf.4xYoIE.bK0BXOYZG', 'admin'),
(2, 'Carlos Ruiz', 'reponedor@supermercado.local', '$2b$10$qOputbnDruKKbacfMTkQX.Qpg9eAUOSCpsZUiN4dhkEbIsYZZFBAS', 'reponedor'),
(3, 'Lucía Martínez', 'cliente@supermercado.local', '$2b$10$zqy4P2bOIFmk8tx5Py0okOzXXmabo0r.hLx1po0GE0KMTj.AzDQJK', 'cliente');

INSERT INTO pasillos (id, numero_pasillo, nombre_seccion, fila_grid, col_grid) VALUES
(1, 1, 'Frutas y Verduras', 2, 2),
(2, 2, 'Panadería y Pastelería', 3, 2),
(3, 3, 'Lácteos y Huevos', 4, 2),
(4, 4, 'Bebidas y Snacks', 5, 2);

INSERT INTO tramos_metro (id, pasillo_id, numero_metro, lado) VALUES
(1, 1, 1, 'izquierda'),
(2, 1, 2, 'izquierda'),
(3, 1, 3, 'izquierda'),
(4, 1, 1, 'derecha'),
(5, 1, 2, 'derecha'),
(6, 1, 3, 'derecha'),
(7, 2, 1, 'izquierda'),
(8, 2, 2, 'izquierda'),
(9, 2, 3, 'izquierda'),
(10, 2, 1, 'derecha'),
(11, 2, 2, 'derecha'),
(12, 2, 3, 'derecha'),
(13, 3, 1, 'izquierda'),
(14, 3, 2, 'izquierda'),
(15, 3, 3, 'izquierda'),
(16, 3, 1, 'derecha'),
(17, 3, 2, 'derecha'),
(18, 3, 3, 'derecha'),
(19, 4, 1, 'izquierda'),
(20, 4, 2, 'izquierda'),
(21, 4, 3, 'izquierda'),
(22, 4, 1, 'derecha'),
(23, 4, 2, 'derecha'),
(24, 4, 3, 'derecha');

INSERT INTO modulos_gondola (id, tramo_id, nivel_altura, capacidad_max)
SELECT (t.id - 1) * 3 + n.nivel_altura,
       t.id,
       n.nivel_altura,
       CASE n.nivel_altura WHEN 1 THEN 80 WHEN 2 THEN 60 ELSE 40 END
FROM tramos_metro AS t
CROSS JOIN (
  SELECT 1 AS nivel_altura
  UNION ALL SELECT 2
  UNION ALL SELECT 3
) AS n
ORDER BY t.id, n.nivel_altura;

INSERT INTO categorias (id, nombre) VALUES
(1, 'Frutas y Verduras'),
(2, 'Panadería y Pastelería'),
(3, 'Lácteos y Huevos'),
(4, 'Carnes y Pescados'),
(5, 'Bebidas'),
(6, 'Snacks y Dulces'),
(7, 'Limpieza'),
(8, 'Congelados');

INSERT INTO productos (id, sku, nombre, precio, categoria_id) VALUES
(1, 'FRV-001', 'Banana Cavendish (kg)', 1.29, 1),
(2, 'FRV-002', 'Tomate cherry (kg)', 1.79, 1),
(3, 'FRV-003', 'Manzana roja (kg)', 1.49, 1),
(4, 'FRV-004', 'Lechuga romana (unidad)', 0.99, 1),
(5, 'PAN-001', 'Pan de molde integral 500 g', 2.19, 2),
(6, 'PAN-002', 'Croissant de mantequilla (unidad)', 0.89, 2),
(7, 'PAN-003', 'Baguette francés 250 g', 1.35, 2),
(8, 'LAC-001', 'Leche entera 1 L', 1.09, 3),
(9, 'LAC-002', 'Huevos camperos (docena)', 2.89, 3),
(10, 'LAC-003', 'Yogur natural 4 x 125 g', 1.65, 3),
(11, 'LAC-004', 'Queso semicurado 250 g', 3.49, 3),
(12, 'BEB-001', 'Agua mineral 1,5 L', 0.65, 5),
(13, 'BEB-002', 'Refresco cola 2 L', 1.99, 5),
(14, 'SNA-001', 'Patatas fritas 150 g', 1.75, 6),
(15, 'LIM-001', 'Detergente líquido 2 L', 4.25, 7);

INSERT INTO ubicacion_stock_sala (id, producto_id, modulo_id, cantidad_actual, stock_minimo) VALUES
(1, 1, 2, 38, 12),
(2, 1, 11, 10, 8),
(3, 2, 3, 8, 10),
(4, 3, 1, 24, 10),
(5, 4, 11, 6, 8),
(6, 5, 20, 22, 8),
(7, 6, 21, 14, 6),
(8, 7, 19, 5, 6),
(9, 8, 38, 45, 15),
(10, 8, 47, 20, 10),
(11, 9, 39, 12, 10),
(12, 10, 37, 30, 12),
(13, 11, 47, 9, 8),
(14, 12, 56, 60, 20),
(15, 12, 65, 25, 15),
(16, 13, 57, 18, 12),
(17, 14, 65, 16, 10),
(18, 15, 66, 7, 6);

COMMIT;
