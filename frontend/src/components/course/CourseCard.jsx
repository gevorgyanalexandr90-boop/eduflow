import { Link } from 'react-router-dom';
import { Clock, CirclePlay, Users } from 'lucide-react';
import CourseCover from './CourseCover.jsx';
import { Avatar, StarRating } from '../ui/Misc.jsx';
import { formatCompact, formatDuration, formatPrice } from '../../utils/format.js';

export default function CourseCard({ course }) {
  return (
    <article className="course-card">
      <Link to={`/courses/${course.slug}`} className="course-card__media" tabIndex={-1} aria-hidden="true">
        <CourseCover course={course} />
        <span className={`course-card__level level--${course.level.toLowerCase()}`}>{course.level}</span>
      </Link>
      <div className="course-card__body">
        {course.category && (
          <span className="course-card__category" style={{ color: course.category.color }}>
            {course.category.name}
          </span>
        )}
        <h3 className="course-card__title">
          <Link to={`/courses/${course.slug}`}>{course.title}</Link>
        </h3>
        {course.instructor && (
          <div className="course-card__instructor">
            <Avatar name={course.instructor.name} color={course.instructor.avatarColor} size={24} />
            <span>{course.instructor.name}</span>
          </div>
        )}
        <div className="course-card__meta">
          <span><CirclePlay size={15} aria-hidden="true" /> {course.lessonCount} lessons</span>
          <span><Clock size={15} aria-hidden="true" /> {formatDuration(course.durationMinutes)}</span>
          <span><Users size={15} aria-hidden="true" /> {formatCompact(course.studentsCount)}</span>
        </div>
        <div className="course-card__footer">
          <StarRating value={course.rating} showValue count={formatCompact(course.ratingCount)} size={14} />
          <span className={`course-card__price ${course.price === 0 ? 'is-free' : ''}`}>{formatPrice(course.price)}</span>
        </div>
      </div>
    </article>
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="course-card course-card--skeleton" aria-hidden="true">
      <span className="skeleton" style={{ aspectRatio: '16 / 9', display: 'block', borderRadius: 0 }} />
      <div className="course-card__body">
        <span className="skeleton" style={{ height: 12, width: '40%' }} />
        <span className="skeleton" style={{ height: 18, width: '90%' }} />
        <span className="skeleton" style={{ height: 18, width: '70%' }} />
        <span className="skeleton" style={{ height: 14, width: '50%' }} />
      </div>
    </div>
  );
}
