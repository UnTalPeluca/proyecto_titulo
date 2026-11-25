import { pool } from './db.js';

const CREAR_TABLA = `
  CREATE TABLE IF NOT EXISTS monopallets_pasillo (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    bloque TINYINT UNSIGNED NOT NULL,
    producto_id INT UNSIGNED NOT NULL,
    motivo VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_monopallets_bloque (bloque),
    CONSTRAINT fk_monopallets_producto FOREIGN KEY (producto_id) REFERENCES productos (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_monopallets_bloque CHECK (bloque BETWEEN 1 AND 4),
    CONSTRAINT chk_monopallets_motivo CHECK (CHAR_LENGTH(TRIM(motivo)) > 0)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
`;

export const ensureMonopalletTable = async () => {
  await pool.execute(CREAR_TABLA);
};
