import { Router } from 'express';
import { actualizarMetros } from '../controllers/tramo.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const rolesTramo = ['supervisor', 'admin', 'administrador'];
const puedeEditarTramo = [authenticate, requireRoles(...rolesTramo)];

router.patch('/:id/metros', ...puedeEditarTramo, asyncHandler(actualizarMetros));

export default router;
