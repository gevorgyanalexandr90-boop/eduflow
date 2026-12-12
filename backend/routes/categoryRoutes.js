import { Router } from 'express';
import * as categories from '../controllers/categoryController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { rules } from './validators.js';

const router = Router();
const adminOnly = [protect, requireRole('admin')];

router.get('/', categories.listCategories);
router.post('/', ...adminOnly, validateBody(rules.category), categories.createCategory);
router.put('/:id', ...adminOnly, validateBody(rules.category, { partial: true }), categories.updateCategory);
router.delete('/:id', ...adminOnly, categories.deleteCategory);

export default router;
