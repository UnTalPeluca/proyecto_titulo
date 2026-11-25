import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './src/config/env.js';
import { testConnection } from './src/config/db.js';
import { ensureMetrosAsignadosColumn } from './src/config/metros.schema.js';
import { ensureMonopalletTable } from './src/config/monopallet.schema.js';
import { ensureMetrosTramosTable } from './src/config/tramos.schema.js';
import apiRoutes from './src/routes/index.js';
import { errorHandler, notFound } from './src/middlewares/error.js';

const app = express();
const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');

app.use(cors());
app.use(express.json());
app.use(express.static(publicDir));
app.use('/api', apiRoutes);
app.use(notFound);
app.use(errorHandler);

try {
  await testConnection();
  await ensureMonopalletTable();
  await ensureMetrosAsignadosColumn();
  await ensureMetrosTramosTable();
  console.log('MariaDB lista');
} catch (error) {
  console.error('No se pudo preparar MariaDB:', error.message);
}

app.listen(config.port, () => {
  console.log(`Servidor escuchando en http://localhost:${config.port}`);
});

export default app;
