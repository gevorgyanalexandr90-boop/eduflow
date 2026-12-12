import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Input, Select, Textarea, Toggle } from '../ui/Field.jsx';
import Button from '../ui/Button.jsx';
import CourseCover from '../course/CourseCover.jsx';

function ListEditor({ label, items, onChange, placeholder, max = 12 }) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const v = draft.trim();
    if (!v || items.includes(v) || items.length >= max) return;
    onChange([...items, v]);
    setDraft('');
  };
  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <ul className="list-editor">
        {items.map((item, i) => (
          <li key={item}>
            <span>{item}</span>
            <button type="button" className="icon-btn" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={`Remove "${item}"`}>
              <X size={16} />
            </button>
          </li>
        ))}
      </ul>
      <div className="list-editor__add">
        <input
          className="input"
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); add(); }
          }}
          aria-label={`Add to ${label}`}
        />
        <Button type="button" variant="secondary" icon={Plus} onClick={add} disabled={!draft.trim() || items.length >= max}>Add</Button>
      </div>
    </div>
  );
}

const empty = {
  title: '', subtitle: '', description: '', categoryId: '', instructorId: '', level: 'Beginner', price: 0, language: 'English',
  objectives: [], requirements: [], theme: 0, isFeatured: false, isPublished: false,
};

export default function CourseForm({ course, categories = [], instructors = [], onSubmit, submitLabel = 'Save course' }) {
  const [form, setForm] = useState(() =>
    course
      ? {
          ...empty,
          ...course,
          categoryId: course.category?.id ?? '',
          instructorId: course.instructor?.id ?? '',
        }
      : empty
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e?.target ? e.target.value : e }));

  const category = categories.find((c) => String(c.id) === String(form.categoryId));
  const preview = { id: course?.id || 1, theme: Number(form.theme), category: category ? { color: category.color, icon: category.icon } : null };

  async function submit(e) {
    e.preventDefault();
    const next = {};
    if (form.title.trim().length < 5) next.title = 'Use at least 5 characters for the title';
    if (!form.categoryId) next.categoryId = 'Choose a category';
    if (!form.instructorId) next.instructorId = 'Choose an instructor';
    if (form.price === '' || Number(form.price) < 0 || Number(form.price) > 999) next.price = 'Enter a price between 0 and 999';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        description: form.description.trim(),
        categoryId: Number(form.categoryId),
        instructorId: Number(form.instructorId),
        level: form.level,
        price: Number(form.price),
        language: form.language.trim() || 'English',
        objectives: form.objectives,
        requirements: form.requirements,
        theme: Number(form.theme),
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
      });
    } catch (err) {
      setErrors(err.errors || {});
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="course-form" onSubmit={submit} noValidate>
      <div className="course-form__main panel">
        <h2>Course details</h2>
        <Input label="Title" value={form.title} onChange={set('title')} error={errors.title} maxLength={120} placeholder="e.g. TypeScript for React Developers" />
        <Input label="Subtitle" optional value={form.subtitle} onChange={set('subtitle')} error={errors.subtitle} maxLength={200} placeholder="One sentence that explains the outcome" />
        <Textarea label="Description" optional rows={6} value={form.description} onChange={set('description')} error={errors.description} maxLength={5000} hint="Separate paragraphs with a blank line." />
        <div className="form-grid">
          <Select label="Category" value={form.categoryId} onChange={set('categoryId')} error={errors.categoryId} placeholder="Choose a category" options={categories.map((c) => ({ value: c.id, label: c.name }))} />
          <Select label="Instructor" value={form.instructorId} onChange={set('instructorId')} error={errors.instructorId} placeholder="Choose an instructor" options={instructors.map((i) => ({ value: i.id, label: `${i.name}, ${i.title}` }))} />
          <Select label="Difficulty" value={form.level} onChange={set('level')} options={['Beginner', 'Intermediate', 'Advanced'].map((l) => ({ value: l, label: l }))} />
          <Input label="Price (USD)" type="number" min="0" max="999" step="1" value={form.price} onChange={set('price')} error={errors.price} hint="Use 0 for a free course." />
          <Input label="Language" value={form.language} onChange={set('language')} maxLength={40} />
        </div>
        <ListEditor label="Learning objectives" items={form.objectives} onChange={set('objectives')} placeholder="What will learners be able to do?" />
        <ListEditor label="Requirements" items={form.requirements} onChange={set('requirements')} placeholder="What should learners know first?" max={10} />
      </div>

      <aside className="course-form__side">
        <div className="panel">
          <h2>Cover</h2>
          <CourseCover course={preview} size="lg" />
          <div className="theme-picker" role="radiogroup" aria-label="Cover pattern">
            {Array.from({ length: 8 }, (_, i) => (
              <button
                type="button"
                key={i}
                role="radio"
                aria-checked={Number(form.theme) === i}
                aria-label={`Pattern ${i + 1}`}
                className={Number(form.theme) === i ? 'is-active' : ''}
                onClick={() => setForm((f) => ({ ...f, theme: i }))}
              >
                <CourseCover course={{ ...preview, theme: i }} size="xs" showIcon={false} />
              </button>
            ))}
          </div>
          <p className="field__hint">The cover color comes from the course category.</p>
        </div>
        <div className="panel">
          <h2>Visibility</h2>
          <Toggle checked={form.isPublished} onChange={set('isPublished')} label="Published" description="Visible in the catalog and open for enrollment" />
          <Toggle checked={form.isFeatured} onChange={set('isFeatured')} label="Featured" description="Shown on the homepage" />
        </div>
        <Button type="submit" size="lg" block loading={saving}>{submitLabel}</Button>
      </aside>
    </form>
  );
}
