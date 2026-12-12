import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Award, Gauge, CalendarClock, Check, ChevronRight, CirclePlay, Clock, FileText, Globe, Infinity as InfinityIcon,
  Smartphone, Users,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import CourseCover from '../components/course/CourseCover.jsx';
import CourseCard from '../components/course/CourseCard.jsx';
import CurriculumAccordion from '../components/course/CurriculumAccordion.jsx';
import InstructorCard from '../components/course/InstructorCard.jsx';
import VideoPlayer from '../components/course/VideoPlayer.jsx';
import { RatingSummary, ReviewForm, ReviewList } from '../components/course/Reviews.jsx';
import { Avatar, Badge, StarRating } from '../components/ui/Misc.jsx';
import { ProgressBar } from '../components/ui/Progress.jsx';
import { ErrorState } from '../components/ui/Feedback.jsx';
import { PageLoader } from '../components/ui/Spinner.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import { formatCompact, formatDate, formatDuration, formatPrice } from '../utils/format.js';

function EnrollPanel({ course, enrollment, onEnroll, enrolling, firstPreview, onPreview }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const learnUrl = `/learn/${course.slug}`;

  let action;
  if (enrollment.isEnrolled) {
    const pct = enrollment.progress?.percent ?? 0;
    action = (
      <>
        <ProgressBar value={pct} label={pct === 100 ? 'Course complete' : 'Your progress'} showValue />
        <Button size="lg" block to={learnUrl} icon={CirclePlay}>
          {pct === 0 ? 'Start learning' : pct === 100 ? 'Review course' : 'Continue learning'}
        </Button>
      </>
    );
  } else if (!user) {
    action = (
      <Button size="lg" block onClick={() => navigate(`/login?redirect=${encodeURIComponent(`/courses/${course.slug}`)}`)}>
        {course.price === 0 ? 'Sign in to enroll for free' : 'Sign in to enroll'}
      </Button>
    );
  } else {
    const labels = {
      free: 'Enroll for free',
      subscription: `Enroll, included in ${user.plan === 'premium' ? 'Premium' : 'Pro'}`,
      admin: 'Enroll (admin access)',
      purchase: `Buy course for ${formatPrice(course.price)}`,
    };
    action = (
      <>
        <Button size="lg" block onClick={onEnroll} loading={enrolling}>{labels[enrollment.access]}</Button>
        {enrollment.access === 'purchase' && (
          <p className="enroll-panel__upsell">
            Or <Link to="/pricing">get Pro</Link> for unlimited access to every course.
          </p>
        )}
      </>
    );
  }

  return (
    <aside className="enroll-panel">
      <button className="enroll-panel__cover" onClick={firstPreview ? () => onPreview(firstPreview) : undefined} disabled={!firstPreview} aria-label={firstPreview ? 'Watch the free preview' : undefined}>
        <CourseCover course={course} size="lg" />
        {firstPreview && (
          <span className="enroll-panel__preview"><CirclePlay size={20} aria-hidden="true" /> Preview this course</span>
        )}
      </button>
      <div className="enroll-panel__body">
        {!enrollment.isEnrolled && <div className="enroll-panel__price">{formatPrice(course.price)}</div>}
        {action}
        <ul className="enroll-panel__includes">
          <li><Clock size={17} aria-hidden="true" /> {formatDuration(course.durationMinutes)} of on-demand video</li>
          <li><FileText size={17} aria-hidden="true" /> {course.lessonCount} lessons with exercises</li>
          <li><Smartphone size={17} aria-hidden="true" /> Watch on desktop, tablet and phone</li>
          <li><InfinityIcon size={17} aria-hidden="true" /> Lifetime access once enrolled</li>
          <li><Award size={17} aria-hidden="true" /> Progress tracking to completion</li>
        </ul>
      </div>
    </aside>
  );
}

export default function CourseDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { data, loading, error, reload, setData } = useApi(() => api.courses.get(slug), [slug, user?.id, user?.plan]);
  const [preview, setPreview] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  useDocumentTitle(data?.course?.title);

  if (loading && !data) return <PageLoader label="Loading course…" />;
  if (error) {
    return (
      <div className="container section">
        <ErrorState error={error.status === 404 ? { message: "We couldn't find that course. It may have been removed or renamed." } : error} onRetry={error.status === 404 ? undefined : reload} />
        <div style={{ textAlign: 'center' }}><Button variant="secondary" to="/courses">Browse all courses</Button></div>
      </div>
    );
  }

  const { course, curriculum, instructor, reviews, ratingBreakdown, enrollment, related, userReview } = data;
  const firstPreview = curriculum.flatMap((s) => s.lessons).find((l) => l.isPreview && l.videoUrl);

  async function enroll(purchase = false) {
    setEnrolling(true);
    try {
      const res = await api.courses.enroll(course.id, purchase);
      toast.success(res.message);
      setCheckoutOpen(false);
      navigate(`/learn/${course.slug}`);
    } catch (err) {
      if (err.status === 402) setCheckoutOpen(true);
      else toast.error(err.message);
    } finally {
      setEnrolling(false);
    }
  }

  const handleEnroll = () => (enrollment.access === 'purchase' ? setCheckoutOpen(true) : enroll(false));

  async function submitReview(values) {
    const res = await api.courses.review(course.id, values);
    toast.success(res.message);
    setData((d) => ({ ...d, reviews: res.reviews, ratingBreakdown: res.ratingBreakdown, course: res.course, userReview: { ...values } }));
  }

  return (
    <div className="course-details">
      <section className="course-hero">
        <div className="container course-hero__grid">
          <div className="course-hero__copy">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/courses">Courses</Link>
              <ChevronRight size={14} aria-hidden="true" />
              {course.category && <Link to={`/courses?category=${course.category.slug}`}>{course.category.name}</Link>}
            </nav>
            <h1>{course.title}</h1>
            <p className="course-hero__subtitle">{course.subtitle}</p>
            <div className="course-hero__facts">
              <StarRating value={course.rating} showValue count={`${formatCompact(course.ratingCount)} ratings`} size={16} />
              <span><Users size={16} aria-hidden="true" /> {formatCompact(course.studentsCount)} students</span>
              <span><Gauge size={16} aria-hidden="true" /> {course.level}</span>
              <span><Globe size={16} aria-hidden="true" /> {course.language}</span>
              <span><CalendarClock size={16} aria-hidden="true" /> Updated {formatDate(course.updatedAt, { month: 'long', year: 'numeric' })}</span>
            </div>
            {course.instructor && (
              <a className="course-hero__instructor" href="#instructor">
                <Avatar name={course.instructor.name} color={course.instructor.avatarColor} size={36} />
                <span>Taught by <strong>{course.instructor.name}</strong>, {course.instructor.title}</span>
              </a>
            )}
            {!course.isPublished && <Badge tone="warning">Draft, visible to admins only</Badge>}
          </div>
        </div>
      </section>

      <div className="container course-body">
        <div className="course-body__main">
          <section className="content-card">
            <h2>What you'll learn</h2>
            <ul className="objectives">
              {course.objectives.map((o) => (
                <li key={o}><Check size={18} aria-hidden="true" /> {o}</li>
              ))}
            </ul>
          </section>

          <section className="content-block">
            <h2>Course curriculum</h2>
            <CurriculumAccordion curriculum={curriculum} onPreview={setPreview} unlocked={enrollment.isEnrolled} />
          </section>

          {course.requirements.length > 0 && (
            <section className="content-block">
              <h2>Requirements</h2>
              <ul className="bullet-list">
                {course.requirements.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </section>
          )}

          <section className="content-block">
            <h2>About this course</h2>
            <div className="prose">
              {course.description.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </section>

          <section className="content-block" id="instructor">
            <h2>Your instructor</h2>
            <InstructorCard instructor={instructor} />
          </section>

          <section className="content-block" id="reviews">
            <h2>Student reviews</h2>
            <RatingSummary rating={course.rating} ratingCount={course.ratingCount} breakdown={ratingBreakdown} />
            {enrollment.isEnrolled && <ReviewForm key={userReview ? 'edit' : 'new'} existing={userReview} onSubmit={submitReview} />}
            <ReviewList reviews={reviews} />
          </section>
        </div>

        <div className="course-body__aside">
          <EnrollPanel course={course} enrollment={enrollment} onEnroll={handleEnroll} enrolling={enrolling} firstPreview={firstPreview} onPreview={setPreview} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="section section--white">
          <div className="container">
            <h2 className="section-title">More in {course.category?.name}</h2>
            <div className="course-grid">{related.map((c) => <CourseCard key={c.id} course={c} />)}</div>
          </div>
        </section>
      )}

      <Modal open={Boolean(preview)} onClose={() => setPreview(null)} title={preview?.title} description={`Free preview from ${course.title}`} size="lg">
        {preview && <VideoPlayer src={preview.videoUrl} title={preview.title} autoPlay />}
      </Modal>

      <Modal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        title="Complete your enrollment"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCheckoutOpen(false)}>Cancel</Button>
            <Button onClick={() => enroll(true)} loading={enrolling}>Pay {formatPrice(course.price)} and enroll</Button>
          </>
        }
      >
        <div className="checkout">
          <div className="checkout__item">
            <CourseCover course={course} size="sm" />
            <div>
              <strong>{course.title}</strong>
              <span>{course.instructor?.name}</span>
            </div>
            <span className="checkout__price">{formatPrice(course.price)}</span>
          </div>
          <p className="notice">Demo checkout: no card details are collected and no money is charged. The purchase is recorded so it appears in admin revenue.</p>
          <p className="text-muted">
            Planning to take more than two courses? <Link to="/pricing">Pro</Link> includes the full catalog for $19/month.
          </p>
        </div>
      </Modal>
    </div>
  );
}
