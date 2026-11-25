import { Router } from 'express';
import { patchStock } from '../controllers/stock.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { requireRoles } from '../middlewares/roles.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(authenticate, requireRoles('admin', 'reponedor'));
router.patch('/:id', asyncHandler(patchStock));

export default router;
