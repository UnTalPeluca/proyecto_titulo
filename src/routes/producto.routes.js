import { Router } from 'express';
import { authenticate } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import {
  actualizar,
  actualizarMetros,
  actualizarUbicacion,
  crear,
  crearUbicacion,
  eliminar,
  eliminarUbicacion,
  listar,
  obtener,
} from '../controllers/producto.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const soloAdmin = [authenticate, requireRoles('admin')];
const rolesMetros = ['supervisor', 'admin', 'administrador'];
const soloMetros = [authenticate, requireRoles(...rolesMetros)];

router.get('/', asyncHandler(listar));
router.patch('/:id/metros', ...soloMetros, asyncHandler(actualizarMetros));
router.get('/:id', asyncHandler(obtener));
router.post('/', ...soloAdmin, asyncHandler(crear));
router.put('/:id', ...soloAdmin, asyncHandler(actualizar));
router.delete('/:id', ...soloAdmin, asyncHandler(eliminar));
router.post('/:id/ubicaciones', ...soloAdmin, asyncHandler(crearUbicacion));
router.put('/:id/ubicaciones/:ubicacionId', ...soloAdmin, asyncHandler(actualizarUbicacion));
router.delete('/:id/ubicaciones/:ubicacionId', ...soloAdmin, asyncHandler(eliminarUbicacion));

export default router;
