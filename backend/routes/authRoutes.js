import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { rules } from './validators.js';

const router = Router();

router.post('/register', validateBody(rules.register), auth.register);
router.post('/login', validateBody(rules.login), auth.login);
router.get('/me', protect, auth.me);

export default router;
