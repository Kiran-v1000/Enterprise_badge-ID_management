import { Router } from 'express';
import { contractorController } from '../controllers/contractorController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { requirePermission } from '../middlewares/rbacMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  createContractorSchema,
  updateContractorSchema,
  listContractorQuerySchema,
  idParamSchema,
} from '../validations/contractorValidation.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission('contractor:read'), validate({ query: listContractorQuerySchema }), contractorController.list);
router.get('/:id', requirePermission('contractor:read'), validate({ params: idParamSchema }), contractorController.getById);
router.post('/', requirePermission('contractor:create'), validate({ body: createContractorSchema }), contractorController.create);
router.patch('/:id', requirePermission('contractor:update'), validate({ params: idParamSchema, body: updateContractorSchema }), contractorController.update);
router.delete('/:id', requirePermission('contractor:delete'), validate({ params: idParamSchema }), contractorController.remove);
router.post('/:id/badge', requirePermission('badge:create'), validate({ params: idParamSchema }), contractorController.issueBadge);

export default router;
