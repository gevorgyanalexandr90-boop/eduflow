import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, Circle, CircleCheck, Clock, Lock, ListVideo, PartyPopper, RotateCcw, X,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { useToast } from '../hooks/useToast.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import VideoPlayer from '../components/course/VideoPlayer.jsx';
import { ProgressBar, ProgressRing } from '../components/ui/Progress.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { PageLoader } from '../components/ui/Spinner.jsx';
import { Avatar, Logo } from '../components/ui/Misc.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import { formatDuration } from '../utils/format.js';

function CurriculumSidebar({ curriculum, currentId, completed, onSelect, onToggle, busyId }) {
  const [collapsed, setCollapsed] = useState(() => new Set());
  let counter = 0;
  return (
    <div className="learn-curriculum">
      {curriculum.map((section, si) => {
        const done = section.lessons.filter((l) => completed.has(l.id)).length;
        const isCollapsed = collapsed.has(section.id);
        return (
          <div key={section.id} className="learn-section">
            <button
              className="learn-section__head"
              aria-expanded={!isCollapsed}
              onClick={() =>
                setCollapsed((prev) => {
                  const next = new Set(prev);
                  next.has(section.id) ? next.delete(section.id) : next.add(section.id);
                  return next;
                })
              }
            >
              <span>
                <small>Section {si + 1}</small>
                <strong>{section.title}</strong>
              </span>
              <span className="learn-section__count">{done}/{section.lessons.length}</span>
              <ChevronDown size={16} className={isCollapsed ? 'is-rotated' : ''} aria-hidden="true" />
            </button>
            {!isCollapsed && (
              <ol className="learn-lessons">
                {section.lessons.map((lesson) => {
                  counter += 1;
                  const isDone = completed.has(lesson.id);

  function finishCourse() {
    if (!isDone) return toggle(lesson);
    if (percent === 100) return setCelebrate(true);
    const left = total - doneCount;
    toast.info(`${left} ${left === 1 ? 'lesson is' : 'lessons are'} still unfinished. Use the checkmarks in Course content to find them.`);
  }
                  const isCurrent = lesson.id === currentId;
                  return (
                    <li key={lesson.id} className={`learn-lesson ${isCurrent ? 'is-current' : ''} ${isDone ? 'is-done' : ''}`}>
                      <button
                        className="learn-lesson__check"
                        onClick={() => onToggle(lesson)}
                        disabled={busyId === lesson.id}
                        aria-label={isDone ? `Mark "${lesson.title}" as not completed` : `Mark "${lesson.title}" as completed`}
                      >
                        {isDone ? <CircleCheck size={20} /> : <Circle size={20} />}
                      </button>
                      <button className="learn-lesson__main" onClick={() => onSelect(lesson.id)} aria-current={isCurrent ? 'true' : undefined}>
                        <span className="learn-lesson__title">{counter}. {lesson.title}</span>
                        <span className="learn-lesson__meta"><Clock size={13} aria-hidden="true" /> {formatDuration(lesson.durationMinutes)}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Learn() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const { data, loading, error, reload } = useApi(() => api.learn.get(slug), [slug]);

  const [completed, setCompleted] = useState(new Set());
  const [busyId, setBusyId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showUpNext, setShowUpNext] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    if (data) setCompleted(new Set(data.completedLessonIds));
  }, [data]);

  const lessons = useMemo(
    () => (data ? data.curriculum.flatMap((s) => s.lessons.map((l) => ({ ...l, sectionTitle: s.title }))) : []),
    [data]
  );
  const requestedId = Number(params.get('lesson'));
  const currentId = lessons.some((l) => l.id === requestedId) ? requestedId : data?.resumeLessonId;
  const index = lessons.findIndex((l) => l.id === currentId);
  const lesson = lessons[index];
  const prev = lessons[index - 1];
  const next = lessons[index + 1];

  useDocumentTitle(lesson ? `${lesson.title} · ${data.course.title}` : 'Learning');

  // Remember the last lesson opened so "Continue learning" resumes here.
  useEffect(() => {
    if (lesson) api.learn.access(lesson.id).catch(() => {});
    setShowUpNext(false);
    setSidebarOpen(false);
  }, [lesson?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const goTo = useCallback(
    (id) => {
      setParams({ lesson: String(id) }, { replace: false });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setParams]
  );

  async function setLessonComplete(target, value) {
    setBusyId(target.id);
    // Optimistic update so the checkmark responds instantly.
    setCompleted((prevSet) => {
      const s = new Set(prevSet);
      value ? s.add(target.id) : s.delete(target.id);
      return s;
    });
    try {
      const res = await api.learn.setProgress(target.id, value);
      setCompleted(new Set(res.completedLessonIds));
      if (value && res.progress.isComplete) setCelebrate(true);
      return res;
    } catch (err) {
      setCompleted((prevSet) => {
        const s = new Set(prevSet);
        value ? s.delete(target.id) : s.add(target.id);
        return s;
      });
      toast.error(err.message);
      return null;
    } finally {
      setBusyId(null);
    }
  }

  const toggle = (target) => setLessonComplete(target, !completed.has(target.id));

  async function completeAndContinue() {
    if (!completed.has(lesson.id)) {
      const res = await setLessonComplete(lesson, true);
      if (!res || res.progress.isComplete) return;
    }
    if (next) goTo(next.id);
  }

  async function onVideoEnded() {
    if (!completed.has(lesson.id)) {
      const res = await setLessonComplete(lesson, true);
      if (res?.progress.isComplete) return;
    }
    if (next) setShowUpNext(true);
  }

  if (loading && !data) return <PageLoader label="Preparing your lesson…" />;
  if (error) {
    if (error.status === 403 || error.status === 404) {
      return (
        <div className="container section">
          <EmptyState
            icon={Lock}
            title={error.status === 403 ? 'Enroll to start this course' : 'Course not found'}
            action={<Button to={error.status === 403 ? `/courses/${slug}` : '/courses'}>{error.status === 403 ? 'View course details' : 'Browse courses'}</Button>}
          >
            {error.message}
          </EmptyState>
        </div>
      );
    }
    return <div className="container section"><ErrorState error={error} onRetry={reload} /></div>;
  }
  if (!lesson) {
    return (
      <div className="container section">
        <EmptyState icon={ListVideo} title="No lessons yet" action={<Button variant="secondary" to={`/courses/${slug}`}>Back to course</Button>}>
          This course doesn't have any lessons published yet. Check back soon.
        </EmptyState>
      </div>
    );
  }

  const { course } = data;
  const total = lessons.length;
  const doneCount = lessons.filter((l) => completed.has(l.id)).length;
  const percent = total ? Math.round((doneCount / total) * 100) : 0;
  const isDone = completed.has(lesson.id);

  return (
    <div className={`learn ${sidebarOpen ? 'is-sidebar-open' : ''}`}>
      <header className="learn-topbar">
        <div className="learn-topbar__left">
          <Logo />
          <span className="learn-topbar__divider" aria-hidden="true" />
          <Link to={`/courses/${course.slug}`} className="learn-topbar__course">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{course.title}</span>
          </Link>
        </div>
        <div className="learn-topbar__right">
          <div className="learn-topbar__progress" title={`${doneCount} of ${total} lessons completed`}>
            <ProgressRing value={percent} size={38} stroke={4} color="var(--accent)" track="rgba(255,255,255,.15)">
              <span className="learn-topbar__pct">{percent}</span>
            </ProgressRing>
            <span><strong>{doneCount}</strong> of {total} lessons</span>
          </div>
          <Button variant="ghost-light" size="sm" to="/dashboard">Dashboard</Button>
          <button className="icon-btn learn-topbar__menu" onClick={() => setSidebarOpen(true)} aria-label="Show course content">
            <ListVideo size={22} />
          </button>
        </div>
      </header>

      <div className="learn-body">
        <section className="learn-main">
          <div className="learn-stage">
            <VideoPlayer src={lesson.videoUrl} title={lesson.title} onEnded={onVideoEnded} />
            {showUpNext && next && (
              <div className="up-next" role="dialog" aria-label="Up next">
                <span>Up next</span>
                <strong>{next.title}</strong>
                <div className="up-next__actions">
                  <Button onClick={() => goTo(next.id)} iconRight={ChevronRight}>Play next lesson</Button>
                  <Button variant="ghost-light" icon={RotateCcw} onClick={() => setShowUpNext(false)}>Stay here</Button>
                </div>
              </div>
            )}
          </div>

          <div className="learn-content">
            <div className="learn-lesson-head">
              <div>
                <span className="learn-lesson-head__section">{lesson.sectionTitle} · Lesson {index + 1} of {total}</span>
                <h1>{lesson.title}</h1>
              </div>
              <Button
                variant={isDone ? 'secondary' : 'accent'}
                icon={isDone ? CircleCheck : Circle}
                onClick={() => toggle(lesson)}
                loading={busyId === lesson.id}
                className={isDone ? 'is-complete' : ''}
              >
                {isDone ? 'Completed' : 'Mark as complete'}
              </Button>
            </div>

            <div className="learn-nav">
              <Button variant="secondary" icon={ChevronLeft} disabled={!prev} onClick={() => prev && goTo(prev.id)}>
                Previous
              </Button>
              <ProgressBar value={percent} label="Course progress" showValue size="sm" tone="accent" />
              {next ? (
                <Button iconRight={ChevronRight} onClick={completeAndContinue} loading={busyId === lesson.id}>
                  {isDone ? 'Next lesson' : 'Complete & continue'}
                </Button>
              ) : (
                <Button iconRight={CircleCheck} onClick={finishCourse} loading={busyId === lesson.id}>
                  {isDone ? 'Finish course' : 'Complete course'}
                </Button>
              )}
            </div>

            <div className="tabs" role="tablist">
              {['overview', 'course'].map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'is-active' : ''} onClick={() => setTab(t)}>
                  {t === 'overview' ? 'Lesson overview' : 'About the course'}
                </button>
              ))}
            </div>
            {tab === 'overview' ? (
              <div className="prose" role="tabpanel">
                <p>{lesson.description || 'This lesson has no written notes yet.'}</p>
                <p className="text-muted"><Clock size={15} aria-hidden="true" /> {formatDuration(lesson.durationMinutes)} · {lesson.sectionTitle}</p>
              </div>
            ) : (
              <div className="prose" role="tabpanel">
                <p>{course.subtitle}</p>
                {course.instructor && (
                  <p className="learn-instructor">
                    <Avatar name={course.instructor.name} color={course.instructor.avatarColor} size={32} />
                    <span>Taught by <strong>{course.instructor.name}</strong>, {course.instructor.title}</span>
                  </p>
                )}
                <ul className="bullet-list">
                  {course.objectives.slice(0, 4).map((o) => <li key={o}>{o}</li>)}
                </ul>
              </div>
            )}
          </div>
        </section>

        <aside className="learn-sidebar" aria-label="Course content">
          <div className="learn-sidebar__head">
            <div>
              <h2>Course content</h2>
              <span>{percent}% complete</span>
            </div>
            <button className="icon-btn learn-sidebar__close" onClick={() => setSidebarOpen(false)} aria-label="Hide course content"><X size={20} /></button>
          </div>
          <CurriculumSidebar curriculum={data.curriculum} currentId={lesson.id} completed={completed} onSelect={goTo} onToggle={toggle} busyId={busyId} />
        </aside>
        {sidebarOpen && <div className="scrim" onClick={() => setSidebarOpen(false)} />}
      </div>

      <Modal
        open={celebrate}
        onClose={() => setCelebrate(false)}
        title="You finished the course"
        size="sm"
        footer={
          <>
            <Button variant="ghost" to={`/courses/${course.slug}#reviews`}>Leave a review</Button>
            <Button to="/dashboard">Back to dashboard</Button>
          </>
        }
      >
        <div className="celebrate">
          <span className="celebrate__icon"><PartyPopper size={34} aria-hidden="true" /></span>
          <p>You completed all {total} lessons of <strong>{course.title}</strong>. It now counts toward your completed courses on the dashboard.</p>
        </div>
      </Modal>
    </div>
  );
}
