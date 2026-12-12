import { Link } from 'react-router-dom';
import { Quote } from 'lucide-react';
import CourseCard, { CourseCardSkeleton } from '../course/CourseCard.jsx';
import { CategoryIcon } from '../ui/Icon.jsx';
import { Avatar } from '../ui/Misc.jsx';
import Button from '../ui/Button.jsx';
import { formatCompact, pluralize } from '../../utils/format.js';

export function SectionHeader({ title, children, action }) {
  return (
    <div className="section-header">
      <div>
        <h2>{title}</h2>
        {children && <p>{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatsBand({ totals }) {
  const stats = [
    { value: totals ? `${formatCompact(totals.learners)}+` : '—', label: 'learners enrolled across the catalog' },
    { value: totals ? totals.courses : '—', label: 'expert-led courses, from first steps to advanced' },
    { value: totals ? formatCompact(totals.lessons) : '—', label: 'bite-sized video lessons with progress tracking' },
    { value: totals ? totals.avgRating.toFixed(1) : '—', label: 'average course rating from verified learners' },
  ];
  return (
    <section className="stats-band" aria-label="EduFlow in numbers">
      <div className="container stats-band__grid">
        {stats.map((s) => (
          <div key={s.label} className="stats-band__item">
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CategoryGrid({ categories = [] }) {
  return (
    <section className="section">
      <div className="container">
        <SectionHeader title="Popular categories" action={<Button variant="ghost" to="/courses">View all courses</Button>}>
          Pick a direction. Every path has beginner-friendly starting points.
        </SectionHeader>
        <div className="category-grid">
          {categories.map((c) => (
            <Link key={c.id} to={`/courses?category=${c.slug}`} className="category-tile" style={{ '--tile-color': c.color }}>
              <span className="category-tile__icon"><CategoryIcon name={c.icon} size={22} /></span>
              <span className="category-tile__name">{c.name}</span>
              <span className="category-tile__count">{pluralize(c.course_count, 'course')}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedCourses({ courses, loading }) {
  return (
    <section className="section section--white">
      <div className="container">
        <SectionHeader title="Featured courses" action={<Button variant="secondary" to="/courses">Browse the catalog</Button>}>
          Our most-loved courses this season, chosen by learner ratings and completion rates.
        </SectionHeader>
        <div className="course-grid">
          {loading ? [0, 1, 2].map((i) => <CourseCardSkeleton key={i} />) : courses.map((c) => <CourseCard key={c.id} course={c} />)}
        </div>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  {
    quote:
      'I had bounced off React tutorials for a year. The way this course builds one real dashboard from start to finish made everything click. Three months later I was hired as a junior front-end developer.',
    name: 'Kwame Mensah',
    role: 'Front-End Developer at a logistics startup',
    color: '#00C9A7',
    course: 'Modern React: From Zero to Production',
  },
  {
    quote: 'The Pandas course paid for itself in a week. I automated a reporting job that used to take my team every Monday morning.',
    name: 'Emma Lindqvist',
    role: 'Operations Analyst',
    color: '#0EA5E9',
    course: 'Python for Data Analysis',
  },
  {
    quote: 'Short lessons, clear progress tracking and a streak that kept me honest. Finally a platform that respects my evenings.',
    name: 'Ravi Patel',
    role: 'Product Designer',
    color: '#E5487A',
    course: 'UI Design Systems in Figma',
  },
];

export function Testimonials() {
  const [featured, ...rest] = TESTIMONIALS;
  return (
    <section className="section">
      <div className="container">
        <SectionHeader title="Learners who made the jump">Stories from people who used EduFlow to change what they do every day.</SectionHeader>
        <div className="testimonials">
          <figure className="testimonial testimonial--featured">
            <Quote size={36} aria-hidden="true" className="testimonial__mark" />
            <blockquote>{featured.quote}</blockquote>
            <figcaption>
              <Avatar name={featured.name} color={featured.color} size={48} />
              <div>
                <strong>{featured.name}</strong>
                <span>{featured.role}</span>
                <small>Took {featured.course}</small>
              </div>
            </figcaption>
          </figure>
          <div className="testimonials__stack">
            {rest.map((t) => (
              <figure key={t.name} className="testimonial">
                <blockquote>{t.quote}</blockquote>
                <figcaption>
                  <Avatar name={t.name} color={t.color} size={40} />
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CtaBanner({ signedIn }) {
  return (
    <section className="section section--tight">
      <div className="container">
        <div className="cta-banner">
          <div>
            <h2>Your next skill is one lesson away.</h2>
            <p>Create a free account, enroll in any free course, and track your progress from the first minute.</p>
          </div>
          <div className="cta-banner__actions">
            <Button size="lg" variant="accent" to={signedIn ? '/courses' : '/register'}>{signedIn ? 'Find your next course' : 'Create a free account'}</Button>
            <Button size="lg" variant="ghost-light" to="/pricing">Compare plans</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
