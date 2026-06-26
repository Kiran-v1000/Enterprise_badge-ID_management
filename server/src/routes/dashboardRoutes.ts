import { Router } from 'express';
import { dashboardController } from '../controllers/dashboardController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { requirePermission } from '../middlewares/rbacMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/summary', requirePermission('dashboard:read'), dashboardController.summary);

export default router;
