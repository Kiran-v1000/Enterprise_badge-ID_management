import { Router } from 'express';
import { employeeController } from '../controllers/employeeController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { requirePermission } from '../middlewares/rbacMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  createEmployeeSchema,
  updateEmployeeSchema,
  listEmployeeQuerySchema,
  idParamSchema,
} from '../validations/employeeValidation.js';

const router = Router();
router.use(authenticate);

router.get('/', requirePermission('employee:read'), validate({ query: listEmployeeQuerySchema }), employeeController.list);
router.get('/:id', requirePermission('employee:read'), validate({ params: idParamSchema }), employeeController.getById);
router.post('/', requirePermission('employee:create'), validate({ body: createEmployeeSchema }), employeeController.create);
router.patch('/:id', requirePermission('employee:update'), validate({ params: idParamSchema, body: updateEmployeeSchema }), employeeController.update);
router.delete('/:id', requirePermission('employee:delete'), validate({ params: idParamSchema }), employeeController.remove);

export default router;
