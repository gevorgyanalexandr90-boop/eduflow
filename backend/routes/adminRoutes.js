import { Router } from 'express';
import * as admin from '../controllers/adminController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { rules } from './validators.js';

const router = Router();

// Every admin endpoint requires a signed-in user with the admin role.
router.use(protect, requireRole('admin'));

router.get('/stats', admin.platformStats);
router.get('/instructors', admin.listInstructors);

router.get('/courses', admin.listCourses);
router.post('/courses', validateBody(rules.course), admin.createCourse);
router.get('/courses/:id', admin.getCourse);
router.put('/courses/:id', validateBody(rules.course, { partial: true }), admin.updateCourse);
router.delete('/courses/:id', admin.deleteCourse);

router.post('/courses/:id/sections', validateBody(rules.section), admin.createSection);
router.put('/sections/:id', validateBody(rules.section, { partial: true }), admin.updateSection);
router.delete('/sections/:id', admin.deleteSection);

router.post('/sections/:id/lessons', validateBody(rules.lesson), admin.createLesson);
router.put('/lessons/:id', validateBody(rules.lesson, { partial: true }), admin.updateLesson);
router.delete('/lessons/:id', admin.deleteLesson);

router.get('/users', admin.listUsers);
router.put('/users/:id', validateBody(rules.adminUser, { partial: true }), admin.updateUser);
router.delete('/users/:id', admin.deleteUser);

export default router;
