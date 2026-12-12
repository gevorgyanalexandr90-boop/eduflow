import { Link } from 'react-router-dom';
import { CircleCheck, Flame, Play, Star } from 'lucide-react';
import Button from '../ui/Button.jsx';
import CourseCover from '../course/CourseCover.jsx';
import { Avatar } from '../ui/Misc.jsx';
import { ProgressBar } from '../ui/Progress.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { formatCompact } from '../../utils/format.js';

const LEARNER_FACES = [
  ['Priya Sharma', '#635BFF'],
  ['Kwame Mensah', '#00C9A7'],
  ['Lucía Fernández', '#FF7A59'],
  ['Hiroshi Tanaka', '#F5A524'],
];

export default function Hero({ spotlight, totals }) {
  const { user } = useAuth();
  return (
    <section className="hero">
      <div className="container hero__grid">
        <div className="hero__copy">
          <h1 className="hero__title">
            <span>Learn Skills.</span>
            <span>Build Your Future.</span>
          </h1>
          <p className="hero__lead">
            Hands-on courses in development, data, design and AI, taught by engineers and designers who ship real products.
            Learn at your own pace, track every lesson, and finish with work you can show.
          </p>
          <div className="hero__actions">
            <Button size="lg" to={user ? '/dashboard' : '/register'}>{user ? 'Go to my dashboard' : 'Get started free'}</Button>
            <Button size="lg" variant="secondary" to="/courses">Explore courses</Button>
          </div>
          <div className="hero__proof">
            <div className="hero__faces">
              {LEARNER_FACES.map(([name, color]) => <Avatar key={name} name={name} color={color} size={36} />)}
            </div>
            <p>
              <span className="hero__proof-rating"><Star size={15} aria-hidden="true" /> {totals ? totals.avgRating.toFixed(1) : '4.8'}</span>{' '}
              average rating from {totals ? formatCompact(totals.learners) : '200k'}+ learners
            </p>
          </div>
        </div>

        <div className="hero__visual" aria-hidden={!spotlight}>
          {spotlight && (
            <>
              <Link to={`/courses/${spotlight.slug}`} className="hero-player">
                <div className="hero-player__screen">
                  <CourseCover course={spotlight} size="lg" />
                  <span className="hero-player__play"><Play size={26} fill="currentColor" /></span>
                </div>
                <div className="hero-player__body">
                  <span className="hero-player__eyebrow">{spotlight.category?.name}</span>
                  <strong>{spotlight.title}</strong>
                  <ProgressBar value={62} size="sm" />
                  <div className="hero-player__meta">
                    <span>Lesson 8 of {spotlight.lessonCount}</span>
                    <span>62% complete</span>
                  </div>
                </div>
              </Link>
              <div className="hero-chip hero-chip--streak">
                <span className="hero-chip__icon"><Flame size={18} /></span>
                <div><strong>8-day streak</strong><span>Keep it going today</span></div>
              </div>
              <div className="hero-chip hero-chip--done">
                <span className="hero-chip__icon"><CircleCheck size={18} /></span>
                <div><strong>Lesson complete</strong><span>18 minutes added to your week</span></div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
