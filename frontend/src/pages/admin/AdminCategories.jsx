import { useState } from 'react';
import { FolderTree, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../api/client.js';
import { useApi } from '../../hooks/useApi.js';
import { useToast } from '../../hooks/useToast.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { AdminHeader } from '../../components/admin/AdminUI.jsx';
import { CATEGORY_ICONS, CategoryIcon } from '../../components/ui/Icon.jsx';
import { EmptyState, ErrorState } from '../../components/ui/Feedback.jsx';
import { Input, Textarea } from '../../components/ui/Field.jsx';
import Modal, { ConfirmDialog } from '../../components/ui/Modal.jsx';
import { Skeleton } from '../../components/ui/Spinner.jsx';
import Button from '../../components/ui/Button.jsx';
import { formatCompact, pluralize } from '../../utils/format.js';

const COLORS = ['#635BFF', '#0EA5E9', '#14B8A6', '#00C9A7', '#F59E0B', '#FF7A59', '#E5487A', '#8B5CF6', '#171827'];

function CategoryModal({ category, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: category?.name || '',
    description: category?.description || '',
    icon: category?.icon || 'BookOpen',
    color: category?.color || COLORS[0],
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e?.preventDefault();
    if (form.name.trim().length < 2) return setErrors({ name: 'Enter a category name' });
    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim(), description: form.description.trim() };
      const res = category ? await api.categories.update(category.id, payload) : await api.categories.create(payload);
      toast.success(category ? 'Category saved' : 'Category created');
      onSaved(res.category);
    } catch (err) {
      setErrors(err.errors || { name: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={category ? 'Edit category' : 'New category'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} loading={saving}>{category ? 'Save category' : 'Create category'}</Button>
        </>
      }
    >
      <form className="stack" onSubmit={submit} noValidate>
        <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} maxLength={40} />
        <Textarea label="Description" optional rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={200} />
        <div className="field">
          <span className="field__label">Icon</span>
          <div className="icon-picker" role="radiogroup" aria-label="Icon">
            {Object.keys(CATEGORY_ICONS).map((key) => (
              <button
                type="button"
                key={key}
                role="radio"
                aria-checked={form.icon === key}
                aria-label={key}
                className={form.icon === key ? 'is-active' : ''}
                style={{ '--tile-color': form.color }}
                onClick={() => setForm({ ...form, icon: key })}
              >
                <CategoryIcon name={key} size={20} />
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="field__label">Color</span>
          <div className="color-picker" role="radiogroup" aria-label="Color">
            {COLORS.map((c) => (
              <button type="button" key={c} role="radio" aria-checked={form.color === c} aria-label={c} className={form.color === c ? 'is-active' : ''} style={{ background: c }} onClick={() => setForm({ ...form, color: c })} />
            ))}
          </div>
        </div>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}

export default function AdminCategories() {
  useDocumentTitle('Categories');
  const toast = useToast();
  const { data, loading, error, reload } = useApi(() => api.categories.list(), []);
  const [editing, setEditing] = useState(null); // category object, or {} for new
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await api.categories.remove(toDelete.id);
      toast.success(`"${toDelete.name}" deleted`);
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <AdminHeader
        title="Categories"
        description="Group courses so learners can browse by topic. Colors also tint course covers."
        actions={<Button icon={Plus} onClick={() => setEditing({})}>New category</Button>}
      />

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="admin-cat-grid">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} height={160} radius={16} />)}</div>
      ) : data.categories.length === 0 ? (
        <EmptyState icon={FolderTree} title="No categories yet" action={<Button icon={Plus} onClick={() => setEditing({})}>Create a category</Button>} />
      ) : (
        <div className="admin-cat-grid">
          {data.categories.map((c) => (
            <article key={c.id} className="admin-cat" style={{ '--tile-color': c.color }}>
              <div className="admin-cat__top">
                <span className="admin-cat__icon"><CategoryIcon name={c.icon} size={22} /></span>
                <div className="row-actions">
                  <button className="icon-btn" onClick={() => setEditing(c)} aria-label={`Edit ${c.name}`}><Pencil size={16} /></button>
                  <button className="icon-btn icon-btn--danger" onClick={() => setToDelete(c)} aria-label={`Delete ${c.name}`}><Trash2 size={16} /></button>
                </div>
              </div>
              <h3>{c.name}</h3>
              <p>{c.description || 'No description'}</p>
              <div className="admin-cat__stats">
                <span>{pluralize(c.course_count, 'course')}</span>
                <span>{formatCompact(c.student_count)} students</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <CategoryModal
          category={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this category?"
        confirmLabel="Delete category"
        message={toDelete && `"${toDelete.name}" will be deleted. Its ${pluralize(toDelete.course_count, 'course')} will stay in the catalog without a category.`}
      />
    </>
  );
}
