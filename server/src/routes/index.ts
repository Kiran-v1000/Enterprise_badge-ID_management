import { Router } from 'express';
import authRoutes from './authRoutes.js';
import employeeRoutes from './employeeRoutes.js';
import badgeRoutes from './badgeRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import contractorRoutes from './contractorRoutes.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ success: true, status: 'ok', service: 'ebims-api' }));

router.use('/auth', authRoutes);
router.use('/employees', employeeRoutes);
router.use('/badges', badgeRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/contractors', contractorRoutes);

export default router;
