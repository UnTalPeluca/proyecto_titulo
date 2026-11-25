SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS monopallets_pasillo;
DROP TABLE IF EXISTS ubicacion_stock_sala;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS modulos_gondola;
DROP TABLE IF EXISTS tramos_metro;
DROP TABLE IF EXISTS pasillos;
DROP TABLE IF EXISTS usuarios;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE usuarios (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('admin', 'reponedor', 'cliente') NOT NULL DEFAULT 'cliente',
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pasillos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  numero_pasillo TINYINT UNSIGNED NOT NULL,
  nombre_seccion VARCHAR(100) NOT NULL,
  fila_grid TINYINT UNSIGNED NOT NULL,
  col_grid TINYINT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pasillos_numero (numero_pasillo),
  UNIQUE KEY uq_pasillos_grid (fila_grid, col_grid),
  CONSTRAINT chk_pasillos_fila_grid CHECK (fila_grid > 0),
  CONSTRAINT chk_pasillos_col_grid CHECK (col_grid > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tramos_metro (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  pasillo_id INT UNSIGNED NOT NULL,
  numero_metro TINYINT UNSIGNED NOT NULL,
  lado ENUM('izquierda', 'derecha') NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_tramos_pasillo_metro_lado (pasillo_id, numero_metro, lado),
  CONSTRAINT fk_tramos_pasillo FOREIGN KEY (pasillo_id) REFERENCES pasillos (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_tramos_numero_metro CHECK (numero_metro > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE modulos_gondola (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tramo_id INT UNSIGNED NOT NULL,
  nivel_altura TINYINT UNSIGNED NOT NULL,
  capacidad_max SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_modulos_tramo_nivel (tramo_id, nivel_altura),
  CONSTRAINT fk_modulos_tramo FOREIGN KEY (tramo_id) REFERENCES tramos_metro (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_modulos_nivel_altura CHECK (nivel_altura > 0),
  CONSTRAINT chk_modulos_capacidad_max CHECK (capacidad_max > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categorias (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categorias_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE productos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  sku VARCHAR(40) NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  categoria_id INT UNSIGNED NOT NULL,
  metros_asignados DECIMAL(3,1) NOT NULL DEFAULT 1.0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_productos_sku (sku),
  KEY idx_productos_nombre (nombre),
  KEY idx_productos_categoria (categoria_id),
  CONSTRAINT fk_productos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_productos_precio CHECK (precio >= 0),
  CONSTRAINT chk_productos_metros_asignados CHECK (metros_asignados IN (0.5, 1.0, 1.5, 2.0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ubicacion_stock_sala (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  producto_id INT UNSIGNED NOT NULL,
  modulo_id INT UNSIGNED NOT NULL,
  cantidad_actual INT UNSIGNED NOT NULL DEFAULT 0,
  stock_minimo INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_stock_producto_modulo (producto_id, modulo_id),
  KEY idx_stock_modulo (modulo_id),
  KEY idx_stock_alertas (cantidad_actual, stock_minimo),
  CONSTRAINT fk_stock_producto FOREIGN KEY (producto_id) REFERENCES productos (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_stock_modulo FOREIGN KEY (modulo_id) REFERENCES modulos_gondola (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_stock_cantidad_actual CHECK (cantidad_actual >= 0),
  CONSTRAINT chk_stock_minimo CHECK (stock_minimo >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE monopallets_pasillo (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  bloque TINYINT UNSIGNED NOT NULL,
  producto_id INT UNSIGNED NOT NULL,
  motivo VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_monopallets_bloque (bloque),
  CONSTRAINT fk_monopallets_producto FOREIGN KEY (producto_id) REFERENCES productos (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_monopallets_bloque CHECK (bloque BETWEEN 1 AND 4),
  CONSTRAINT chk_monopallets_motivo CHECK (CHAR_LENGTH(TRIM(motivo)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE metros_tramos (
  tramo_id INT UNSIGNED NOT NULL,
  metros DECIMAL(3,1) NOT NULL,
  PRIMARY KEY (tramo_id),
  CONSTRAINT fk_metros_tramos_tramo FOREIGN KEY (tramo_id) REFERENCES tramos_metro (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_metros_tramos_metros CHECK (metros BETWEEN 0.1 AND 5.0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
