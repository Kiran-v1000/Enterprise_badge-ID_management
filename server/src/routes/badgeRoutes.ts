import { Router } from 'express';
import { badgeController } from '../controllers/badgeController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { requirePermission } from '../middlewares/rbacMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  createBadgeSchema,
  listBadgeQuerySchema,
  changeStatusSchema,
  verifyBadgeSchema,
  idParamSchema,
} from '../validations/badgeValidation.js';

const router = Router();

// Public-facing identity verification (used by scanners / kiosks).
router.post('/verify', validate({ body: verifyBadgeSchema }), badgeController.verify);

router.use(authenticate);

router.get('/', requirePermission('badge:read'), validate({ query: listBadgeQuerySchema }), badgeController.list);
router.get('/:id', requirePermission('badge:read'), validate({ params: idParamSchema }), badgeController.getById);
router.get('/:id/artifacts', requirePermission('badge:read'), validate({ params: idParamSchema }), badgeController.artifacts);
router.get('/:id/pdf', requirePermission('badge:print'), validate({ params: idParamSchema }), badgeController.pdf);
router.post('/', requirePermission('badge:create'), validate({ body: createBadgeSchema }), badgeController.create);
router.post('/:id/reissue', requirePermission('badge:create'), validate({ params: idParamSchema }), badgeController.reissue);
router.patch('/:id/status', requirePermission('badge:update'), validate({ params: idParamSchema, body: changeStatusSchema }), badgeController.changeStatus);

export default router;
