import { Router } from 'express';
import * as courses from '../controllers/courseController.js';
import { enroll } from '../controllers/enrollmentController.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { rules } from './validators.js';

const router = Router();

router.get('/', courses.listCourses);
router.get('/:slug', optionalAuth, courses.getCourse);
router.post('/:courseId/enroll', protect, validateBody(rules.enroll), enroll);
router.post('/:id/reviews', protect, validateBody(rules.review), courses.addReview);

export default router;
