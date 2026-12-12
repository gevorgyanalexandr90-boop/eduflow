import { Router } from 'express';
import * as learning from '../controllers/learningController.js';
import { protect } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { rules } from './validators.js';

const router = Router();

router.use(protect);
router.get('/courses/:slug', learning.getLearningData);
router.post('/lessons/:lessonId/progress', validateBody(rules.progress), learning.setLessonProgress);
router.post('/lessons/:lessonId/access', learning.trackLessonAccess);

export default router;
