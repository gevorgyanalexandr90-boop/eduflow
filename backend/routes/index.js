import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import courseRoutes from './courseRoutes.js';
import learningRoutes from './learningRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import adminRoutes from './adminRoutes.js';
import { listPlans } from '../controllers/authController.js';
import { getInstructor } from '../controllers/courseController.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
router.get('/plans', listPlans);
router.get('/instructors/:id', getInstructor);

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use('/learn', learningRoutes);
router.use('/categories', categoryRoutes);
router.use('/admin', adminRoutes);

export default router;
