import { useState } from 'react';
import { Check, Eye, ListVideo, Pencil, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../api/client.js';
import { useToast } from '../../hooks/useToast.js';
import { Input, Select, Textarea, Toggle } from '../ui/Field.jsx';
import Modal, { ConfirmDialog } from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import { EmptyState } from '../ui/Feedback.jsx';
import { Badge } from '../ui/Misc.jsx';
import { formatDuration, pluralize } from '../../utils/format.js';

function LessonModal({ open, onClose, lesson, sectionId, sections, onSave }) {
  const [form, setForm] = useState(() => ({
    title: lesson?.title || '',
    description: lesson?.description || '',
    videoUrl: lesson?.videoUrl || '',
    durationMinutes: lesson?.durationMinutes || 10,
    isPreview: lesson?.isPreview || false,
    sectionId: lesson?.sectionId || sectionId,
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e?.target ? e.target.value : e }));

  async function submit(e) {
    e.preventDefault();
    const next = {};
    if (form.title.trim().length < 2) next.title = 'Enter a lesson title';
    const d = Number(form.durationMinutes);
    if (!Number.isFinite(d) || d < 1 || d > 600) next.durationMinutes = 'Enter a duration between 1 and 600 minutes';
    if (form.videoUrl && !/^https?:\/\//i.test(form.videoUrl.trim())) next.videoUrl = 'Use a full URL starting with https://';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await onSave({ ...form, title: form.title.trim(), videoUrl: form.videoUrl.trim(), durationMinutes: d, sectionId: Number(form.sectionId) });
      onClose();
    } catch (err) {
      setErrors(err.errors || { title: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={lesson ? 'Edit lesson' : 'Add a lesson'}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} loading={saving}>{lesson ? 'Save lesson' : 'Add lesson'}</Button>
        </>
      }
    >
      <form className="stack" onSubmit={submit} noValidate>
        <Input label="Lesson title" value={form.title} onChange={set('title')} error={errors.title} maxLength={140} />
        <Textarea label="Lesson notes" optional rows={3} value={form.description} onChange={set('description')} maxLength={2000} />
        <Input label="Video URL" optional value={form.videoUrl} onChange={set('videoUrl')} error={errors.videoUrl} placeholder="https://… (.mp4, YouTube or Vimeo link)" />
        <div className="form-grid">
          <Input label="Duration (minutes)" type="number" min="1" max="600" value={form.durationMinutes} onChange={set('durationMinutes')} error={errors.durationMinutes} />
          {lesson && sections.length > 1 && (
            <Select label="Section" value={form.sectionId} onChange={set('sectionId')} options={sections.map((s) => ({ value: s.id, label: s.title }))} />
          )}
        </div>
        <Toggle checked={form.isPreview} onChange={set('isPreview')} label="Free preview" description="Anyone can watch this lesson from the course page" />
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

function SectionTitle({ section, onRename }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(section.title);
  if (!editing) {
    return (
      <div className="cur-section__title">
        <h3>{section.title}</h3>
        <button className="icon-btn" onClick={() => setEditing(true)} aria-label={`Rename section ${section.title}`}><Pencil size={16} /></button>
      </div>
    );
  }
  const save = async () => {
    if (title.trim().length >= 2 && title.trim() !== section.title) await onRename(title.trim());
    setEditing(false);
  };
  return (
    <form className="cur-section__title is-editing" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus aria-label="Section title" maxLength={120} />
      <button type="submit" className="icon-btn" aria-label="Save section title"><Check size={18} /></button>
      <button type="button" className="icon-btn" onClick={() => { setTitle(section.title); setEditing(false); }} aria-label="Cancel"><X size={18} /></button>
    </form>
  );
}

export default function CurriculumEditor({ courseId, curriculum, onChange }) {
  const toast = useToast();
  const [newSection, setNewSection] = useState('');
  const [lessonModal, setLessonModal] = useState(null); // { lesson?, sectionId }
  const [confirm, setConfirm] = useState(null); // { type, item }
  const [busy, setBusy] = useState(false);

  async function run(promise, message) {
    try {
      const res = await promise;
      onChange(res.curriculum);
      if (message) toast.success(message);
      return res;
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  }

  async function addSection(e) {
    e.preventDefault();
    if (newSection.trim().length < 2) return;
    await run(api.admin.createSection(courseId, newSection.trim()), 'Section added');
    setNewSection('');
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      if (confirm.type === 'section') await run(api.admin.deleteSection(confirm.item.id), 'Section deleted');
      else await run(api.admin.deleteLesson(confirm.item.id), 'Lesson deleted');
      setConfirm(null);
    } catch { /* toast shown */ } finally {
      setBusy(false);
    }
  }

  const saveLesson = (values) =>
    lessonModal.lesson
      ? run(api.admin.updateLesson(lessonModal.lesson.id, values), 'Lesson saved')
      : run(api.admin.createLesson(lessonModal.sectionId, values), 'Lesson added');

  const totalLessons = curriculum.reduce((s, sec) => s + sec.lessons.length, 0);
  const totalMinutes = curriculum.reduce((s, sec) => s + sec.lessons.reduce((a, l) => a + l.durationMinutes, 0), 0);

  return (
    <section className="panel curriculum-editor">
      <div className="panel__head">
        <div>
          <h2>Curriculum</h2>
          <p>{pluralize(curriculum.length, 'section')}, {pluralize(totalLessons, 'lesson')}, {formatDuration(totalMinutes)} of video</p>
        </div>
      </div>

      {curriculum.length === 0 && (
        <EmptyState icon={ListVideo} title="No sections yet">Add a section below, then add lessons to it.</EmptyState>
      )}

      {curriculum.map((section, si) => (
        <div key={section.id} className="cur-section">
          <div className="cur-section__head">
            <span className="cur-section__num">Section {si + 1}</span>
            <SectionTitle section={section} onRename={(title) => run(api.admin.updateSection(section.id, { title }), 'Section renamed')} />
            <button className="icon-btn icon-btn--danger" onClick={() => setConfirm({ type: 'section', item: section })} aria-label={`Delete section ${section.title}`}>
              <Trash2 size={17} />
            </button>
          </div>
          <ul className="cur-lessons">
            {section.lessons.map((lesson) => (
              <li key={lesson.id}>
                <span className="cur-lessons__title">{lesson.title}</span>
                {lesson.isPreview && <Badge tone="accent"><Eye size={12} aria-hidden="true" /> Preview</Badge>}
                {!lesson.videoUrl && <Badge tone="warning">No video</Badge>}
                <span className="cur-lessons__dur">{formatDuration(lesson.durationMinutes)}</span>
                <button className="icon-btn" onClick={() => setLessonModal({ lesson, sectionId: section.id })} aria-label={`Edit ${lesson.title}`}><Pencil size={16} /></button>
                <button className="icon-btn icon-btn--danger" onClick={() => setConfirm({ type: 'lesson', item: lesson })} aria-label={`Delete ${lesson.title}`}><Trash2 size={16} /></button>
              </li>
            ))}
          </ul>
          <Button variant="ghost" size="sm" icon={Plus} onClick={() => setLessonModal({ sectionId: section.id })}>Add lesson</Button>
        </div>
      ))}

      <form className="add-section" onSubmit={addSection}>
        <input className="input" placeholder="New section title, e.g. Getting started" value={newSection} onChange={(e) => setNewSection(e.target.value)} maxLength={120} aria-label="New section title" />
        <Button type="submit" variant="secondary" icon={Plus} disabled={newSection.trim().length < 2}>Add section</Button>
      </form>

      {lessonModal && (
        <LessonModal
          key={lessonModal.lesson?.id || `new-${lessonModal.sectionId}`}
          open
          onClose={() => setLessonModal(null)}
          lesson={lessonModal.lesson}
          sectionId={lessonModal.sectionId}
          sections={curriculum}
          onSave={saveLesson}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={confirmDelete}
        loading={busy}
        title={confirm?.type === 'section' ? 'Delete this section?' : 'Delete this lesson?'}
        confirmLabel={confirm?.type === 'section' ? 'Delete section' : 'Delete lesson'}
        message={
          confirm?.type === 'section'
            ? `"${confirm.item.title}" and its ${pluralize(confirm.item.lessons.length, 'lesson')} will be permanently deleted, along with learners' progress on them.`
            : confirm && `"${confirm.item.title}" will be permanently deleted, along with learners' progress on it.`
        }
      />
    </section>
  );
}
