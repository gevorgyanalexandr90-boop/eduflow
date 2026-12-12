import { useState } from 'react';
import { ChevronDown, CirclePlay, Lock } from 'lucide-react';
import { formatDuration, pluralize } from '../../utils/format.js';

export default function CurriculumAccordion({ curriculum = [], onPreview, unlocked = false }) {
  const [open, setOpen] = useState(() => new Set(curriculum.slice(0, 1).map((s) => s.id)));
  const allOpen = open.size === curriculum.length;

  const toggle = (id) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const totalLessons = curriculum.reduce((s, sec) => s + sec.lessons.length, 0);
  const totalMinutes = curriculum.reduce((s, sec) => s + sec.lessons.reduce((a, l) => a + l.durationMinutes, 0), 0);

  return (
    <div className="curriculum">
      <div className="curriculum__summary">
        <span>
          {pluralize(curriculum.length, 'section')} · {pluralize(totalLessons, 'lesson')} · {formatDuration(totalMinutes)} total
        </span>
        <button className="link-btn" onClick={() => setOpen(allOpen ? new Set() : new Set(curriculum.map((s) => s.id)))}>
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      {curriculum.map((section, idx) => {
        const isOpen = open.has(section.id);
        const minutes = section.lessons.reduce((a, l) => a + l.durationMinutes, 0);
        return (
          <div key={section.id} className={`curriculum__section ${isOpen ? 'is-open' : ''}`}>
            <button className="curriculum__header" onClick={() => toggle(section.id)} aria-expanded={isOpen}>
              <ChevronDown size={18} className="curriculum__chevron" aria-hidden="true" />
              <span className="curriculum__title">
                <small>Section {idx + 1}</small>
                {section.title}
              </span>
              <span className="curriculum__meta">
                {pluralize(section.lessons.length, 'lesson')} · {formatDuration(minutes)}
              </span>
            </button>
            {isOpen && (
              <ul className="curriculum__lessons">
                {section.lessons.map((lesson) => {
                  const canPreview = lesson.isPreview && lesson.videoUrl && onPreview;
                  return (
                    <li key={lesson.id} className="curriculum__lesson">
                      {unlocked || lesson.isPreview ? <CirclePlay size={17} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" className="text-faint" />}
                      {canPreview ? (
                        <button className="curriculum__lesson-title link-btn" onClick={() => onPreview(lesson)}>
                          {lesson.title}
                        </button>
                      ) : (
                        <span className="curriculum__lesson-title">{lesson.title}</span>
                      )}
                      {lesson.isPreview && !unlocked && <span className="badge badge--accent">Free preview</span>}
                      <span className="curriculum__duration">{formatDuration(lesson.durationMinutes)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
