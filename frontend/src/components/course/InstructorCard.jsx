import { Award, BookOpen, Star, Users } from 'lucide-react';
import { Avatar } from '../ui/Misc.jsx';
import { formatCompact, formatNumber } from '../../utils/format.js';

export default function InstructorCard({ instructor }) {
  if (!instructor) return null;
  return (
    <div className="instructor-card">
      <div className="instructor-card__head">
        <Avatar name={instructor.name} color={instructor.avatar_color} size={72} />
        <div>
          <h3>{instructor.name}</h3>
          <p className="text-muted">{instructor.title}</p>
        </div>
      </div>
      <ul className="instructor-card__stats">
        <li><Star size={16} aria-hidden="true" /> <strong>{instructor.rating || '—'}</strong> instructor rating</li>
        <li><Award size={16} aria-hidden="true" /> <strong>{formatNumber(instructor.review_count)}</strong> reviews</li>
        <li><Users size={16} aria-hidden="true" /> <strong>{formatCompact(instructor.student_count)}</strong> students</li>
        <li><BookOpen size={16} aria-hidden="true" /> <strong>{instructor.course_count}</strong> courses</li>
      </ul>
      <p className="instructor-card__bio">{instructor.bio}</p>
      <p className="text-faint">{instructor.years_experience} years of industry experience</p>
    </div>
  );
}
