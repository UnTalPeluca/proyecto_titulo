import { Router } from 'express';
import * as controller from '../controllers/monopallet.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const soloOperativos = [authenticate, requireRoles('admin', 'reponedor')];

router.get('/', asyncHandler(controller.listar));
router.get('/:bloque', asyncHandler(controller.obtener));
router.put('/:bloque', ...soloOperativos, asyncHandler(controller.guardar));
router.delete('/:bloque', ...soloOperativos, asyncHandler(controller.eliminar));

export default router;
