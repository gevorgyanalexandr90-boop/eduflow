import { CategoryModel } from '../models/categoryModel.js';
import { AppError } from '../utils/AppError.js';
import { slugify } from '../utils/helpers.js';

export function listCategories(_req, res) {
  res.json({ categories: CategoryModel.list() });
}

export function createCategory(req, res) {
  const { name, icon = 'BookOpen', color = '#635BFF', description = '' } = req.body;
  const slug = slugify(name);
  if (!slug) throw AppError.badRequest('Category name must contain letters or numbers');
  if (CategoryModel.findBySlug(slug)) throw AppError.conflict('A category with this name already exists');
  res.status(201).json({ category: CategoryModel.create({ name, slug, icon, color, description }) });
}

export function updateCategory(req, res) {
  const id = Number(req.params.id);
  if (!CategoryModel.findById(id)) throw AppError.notFound('Category not found');
  const data = { ...req.body };
  if (data.name) {
    data.slug = slugify(data.name);
    const clash = CategoryModel.findBySlug(data.slug);
    if (clash && clash.id !== id) throw AppError.conflict('A category with this name already exists');
  }
  res.json({ category: CategoryModel.update(id, data) });
}

export function deleteCategory(req, res) {
  const removed = CategoryModel.remove(Number(req.params.id));
  if (!removed) throw AppError.notFound('Category not found');
  // Courses in this category are kept and become "Uncategorized" (ON DELETE SET NULL).
  res.json({ message: 'Category deleted' });
}
