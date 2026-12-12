import { CourseModel } from '../models/courseModel.js';
import { EnrollmentModel } from '../models/enrollmentModel.js';
import { AppError } from '../utils/AppError.js';
import { accessFor } from './courseController.js';

export function enroll(req, res) {
  const course = CourseModel.findById(req.params.courseId);
  if (!course || !course.isPublished) throw AppError.notFound('Course not found');

  const existing = EnrollmentModel.find(req.user.id, course.id);
  if (existing) return res.json({ message: 'You are already enrolled', enrollment: existing, course });

  const access = accessFor(req.user, course);
  let amountPaid = 0;

  if (access === 'purchase') {
    if (req.body?.purchase !== true) {
      throw AppError.paymentRequired('This course is not included in the Free plan', {
        code: 'PAYMENT_REQUIRED',
        price: course.price,
      });
    }
    amountPaid = course.price; // Demo checkout: recorded as revenue, no card is charged.
  }

  const enrollment = EnrollmentModel.create({ userId: req.user.id, courseId: course.id, accessType: access, amountPaid });
  res.status(201).json({ message: `You're enrolled in ${course.title}`, enrollment, course: CourseModel.findById(course.id) });
}

export function myEnrollments(req, res) {
  res.json({ enrollments: EnrollmentModel.listForUser(req.user.id) });
}
