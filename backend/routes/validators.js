import { PLAN_IDS } from '../config/plans.js';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const ROLES = ['student', 'instructor', 'admin'];

export const rules = {
  register: {
    name: { required: true, label: 'Full name', min: 2, max: 60 },
    email: { required: true, type: 'email', label: 'Email' },
    password: { required: true, type: 'password', label: 'Password' },
    plan: { oneOf: PLAN_IDS, label: 'Plan' },
  },
  login: {
    email: { required: true, type: 'email', label: 'Email' },
    password: { required: true, label: 'Password', max: 200 },
  },
  profile: {
    name: { label: 'Full name', min: 2, max: 60 },
    headline: { label: 'Headline', max: 100 },
    bio: { label: 'Bio', max: 500 },
  },
  password: {
    currentPassword: { required: true, label: 'Current password', max: 200 },
    newPassword: { required: true, type: 'password', label: 'New password' },
  },
  plan: {
    plan: { required: true, oneOf: PLAN_IDS, label: 'Plan' },
  },
  review: {
    rating: { required: true, type: 'number', integer: true, min: 1, max: 5, label: 'Rating' },
    comment: { required: true, label: 'Review', min: 10, max: 1000 },
  },
  progress: {
    completed: { type: 'boolean', default: true },
  },
  enroll: {
    purchase: { type: 'boolean', default: false },
  },
  category: {
    name: { required: true, label: 'Name', min: 2, max: 40 },
    icon: { label: 'Icon', max: 40 },
    color: { label: 'Color', max: 20 },
    description: { label: 'Description', max: 200 },
  },
  course: {
    title: { required: true, label: 'Title', min: 5, max: 120 },
    subtitle: { label: 'Subtitle', max: 200 },
    description: { label: 'Description', max: 5000 },
    categoryId: { type: 'number', integer: true, label: 'Category' },
    instructorId: { type: 'number', integer: true, label: 'Instructor' },
    level: { oneOf: LEVELS, label: 'Level' },
    price: { type: 'number', min: 0, max: 999, label: 'Price' },
    language: { label: 'Language', max: 40 },
    objectives: { type: 'array', max: 12, label: 'Learning objectives' },
    requirements: { type: 'array', max: 10, label: 'Requirements' },
    theme: { type: 'number', integer: true, min: 0, max: 7, label: 'Cover theme' },
    isFeatured: { type: 'boolean' },
    isPublished: { type: 'boolean' },
  },
  section: {
    title: { required: true, label: 'Section title', min: 2, max: 120 },
    position: { type: 'number', integer: true, min: 0 },
  },
  lesson: {
    title: { required: true, label: 'Lesson title', min: 2, max: 140 },
    description: { label: 'Description', max: 2000 },
    videoUrl: { label: 'Video URL', max: 500 },
    durationMinutes: { type: 'number', integer: true, min: 1, max: 600, label: 'Duration' },
    isPreview: { type: 'boolean' },
    sectionId: { type: 'number', integer: true },
    position: { type: 'number', integer: true, min: 0 },
  },
  adminUser: {
    role: { oneOf: ROLES, label: 'Role' },
    plan: { oneOf: PLAN_IDS, label: 'Plan' },
  },
};
