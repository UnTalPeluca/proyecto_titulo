import { Router } from 'express';
import { obtenerMapa } from '../controllers/mapa.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(obtenerMapa));

export default router;
