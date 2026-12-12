import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { studentDashboard } from '../controllers/dashboardController.js';
import { myEnrollments } from '../controllers/enrollmentController.js';
import { protect } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { rules } from './validators.js';

const router = Router();

router.use(protect);
router.put('/me', validateBody(rules.profile, { partial: true }), auth.updateProfile);
router.put('/me/password', validateBody(rules.password), auth.changePassword);
router.put('/me/plan', validateBody(rules.plan), auth.changePlan);
router.get('/me/enrollments', myEnrollments);
router.get('/me/dashboard', studentDashboard);

export default router;
