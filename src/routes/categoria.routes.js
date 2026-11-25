import { Router } from 'express';
import {
  actualizar,
  crear,
  eliminar,
  listar,
} from '../controllers/categoria.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const rolesCatalogo = ['admin', 'administrador', 'supervisor'];
const soloGestion = [authenticate, requireRoles(...rolesCatalogo)];

router.get('/', asyncHandler(listar));
router.post('/', ...soloGestion, asyncHandler(crear));
router.put('/:id', ...soloGestion, asyncHandler(actualizar));
router.delete('/:id', ...soloGestion, asyncHandler(eliminar));

export default router;
