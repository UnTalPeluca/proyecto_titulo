import { pool } from './db.js';

const AGREGAR_COLUMNA = `
  ALTER TABLE productos
  ADD COLUMN IF NOT EXISTS metros_asignados DECIMAL(3,1) NOT NULL DEFAULT 1.0
  CHECK (metros_asignados IN (0.5, 1.0, 1.5, 2.0))
`;

export const ensureMetrosAsignadosColumn = async () => {
  await pool.execute(AGREGAR_COLUMNA);
};
