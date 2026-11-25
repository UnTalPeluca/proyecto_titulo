import { pool } from './db.js';

const CREAR_TABLA = `
  CREATE TABLE IF NOT EXISTS metros_tramos (
    tramo_id INT UNSIGNED NOT NULL,
    metros DECIMAL(3,1) NOT NULL,
    PRIMARY KEY (tramo_id),
    CONSTRAINT fk_metros_tramos_tramo FOREIGN KEY (tramo_id) REFERENCES tramos_metro (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_metros_tramos_metros CHECK (metros BETWEEN 0.1 AND 5.0)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
`;

export const ensureMetrosTramosTable = async () => {
  await pool.execute(CREAR_TABLA);
};
