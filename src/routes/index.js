import { Router } from 'express';
import authRoutes from './auth.routes.js';
import categoriaRoutes from './categoria.routes.js';
import pasilloRoutes from './pasillo.routes.js';
import productoRoutes from './producto.routes.js';
import mapaRoutes from './mapa.routes.js';
import monopalletRoutes from './monopallet.routes.js';
import stockRoutes from './stock.routes.js';
import tramoRoutes from './tramo.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categorias', categoriaRoutes);
router.use('/pasillos', pasilloRoutes);
router.use('/productos', productoRoutes);
router.use('/mapa', mapaRoutes);
router.use('/monopallets', monopalletRoutes);
router.use('/stock', stockRoutes);
router.use('/tramos', tramoRoutes);

export default router;
