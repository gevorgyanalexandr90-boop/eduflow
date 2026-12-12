import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../../api/client.js';
import { useApi } from '../../hooks/useApi.js';
import { useToast } from '../../hooks/useToast.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { AdminHeader } from '../../components/admin/AdminUI.jsx';
import CourseCover from '../../components/course/CourseCover.jsx';
import { EmptyState, ErrorState } from '../../components/ui/Feedback.jsx';
import { Toggle } from '../../components/ui/Field.jsx';
import { ConfirmDialog } from '../../components/ui/Modal.jsx';
import { Skeleton } from '../../components/ui/Spinner.jsx';
import Button from '../../components/ui/Button.jsx';
import { formatCompact, formatPrice } from '../../utils/format.js';

export default function AdminCourses() {
  useDocumentTitle('Manage courses');
  const toast = useToast();
  const { data, loading, error, reload, setData } = useApi(() => api.admin.courses(), []);
  const categories = useApi(() => api.categories.list(), []);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('all');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const courses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.courses || []).filter(
      (c) =>
        (!q || c.title.toLowerCase().includes(q) || c.instructor?.name.toLowerCase().includes(q)) &&
        (!category || c.category?.slug === category) &&
        (status === 'all' || (status === 'published' ? c.isPublished : !c.isPublished))
    );
  }, [data, search, category, status]);

  async function patch(course, changes, message) {
    // Optimistic toggle, rolled back if the API refuses.
    setData((d) => ({ ...d, courses: d.courses.map((c) => (c.id === course.id ? { ...c, ...changes } : c)) }));
    try {
      await api.admin.updateCourse(course.id, changes);
      toast.success(message);
    } catch (err) {
      setData((d) => ({ ...d, courses: d.courses.map((c) => (c.id === course.id ? course : c)) }));
      toast.error(err.message);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await api.admin.deleteCourse(toDelete.id);
      setData((d) => ({ ...d, courses: d.courses.filter((c) => c.id !== toDelete.id) }));
      toast.success(`"${toDelete.title}" was deleted`);
      setToDelete(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <AdminHeader
        title="Courses & lessons"
        description="Create courses, edit their curriculum, and control what's visible in the catalog."
        actions={<Button icon={Plus} to="/admin/courses/new">New course</Button>}
      />

      <div className="toolbar">
        <div className="toolbar__search">
          <Search size={18} aria-hidden="true" />
          <input type="search" placeholder="Search by title or instructor" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search courses" />
        </div>
        <select className="input select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {(categories.data?.categories || []).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <div className="segmented" role="radiogroup" aria-label="Status">
          {[['all', 'All'], ['published', 'Published'], ['draft', 'Drafts']].map(([v, l]) => (
            <button key={v} role="radio" aria-checked={status === v} className={status === v ? 'is-active' : ''} onClick={() => setStatus(v)}>{l}</button>
          ))}
        </div>
      </div>

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <Skeleton height={420} radius={20} />
      ) : courses.length === 0 ? (
        <EmptyState icon={BookOpen} title="No courses found" action={<Button icon={Plus} to="/admin/courses/new">Create a course</Button>}>
          {data.courses.length ? 'No courses match these filters.' : 'Create your first course to start building the catalog.'}
        </EmptyState>
      ) : (
        <div className="panel panel--flush">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Level</th>
                  <th className="num">Price</th>
                  <th className="num">Lessons</th>
                  <th className="num">Students</th>
                  <th>Published</th>
                  <th>Featured</th>
                  <th><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="cell-course">
                        <CourseCover course={c} size="xs" showIcon={false} />
                        <div>
                          <Link to={`/admin/courses/${c.id}`}>{c.title}</Link>
                          <span>{c.category?.name || 'Uncategorized'} · {c.instructor?.name || 'No instructor'}</span>
                        </div>
                      </div>
                    </td>
                    <td><span className={`level-pill level--${c.level.toLowerCase()}`}>{c.level}</span></td>
                    <td className="num">{formatPrice(c.price)}</td>
                    <td className="num">{c.lessonCount}</td>
                    <td className="num">{formatCompact(c.studentsCount)}</td>
                    <td>
                      <Toggle checked={c.isPublished} onChange={(v) => patch(c, { isPublished: v }, v ? 'Course published' : 'Course moved to drafts')} />
                    </td>
                    <td>
                      <Toggle checked={c.isFeatured} onChange={(v) => patch(c, { isFeatured: v }, v ? 'Added to featured courses' : 'Removed from featured courses')} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link className="icon-btn" to={`/courses/${c.slug}`} aria-label={`View ${c.title}`} title="View"><Eye size={17} /></Link>
                        <Link className="icon-btn" to={`/admin/courses/${c.id}`} aria-label={`Edit ${c.title}`} title="Edit"><Pencil size={17} /></Link>
                        <button className="icon-btn icon-btn--danger" onClick={() => setToDelete(c)} aria-label={`Delete ${c.title}`} title="Delete"><Trash2 size={17} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this course?"
        confirmLabel="Delete course"
        message={toDelete && `"${toDelete.title}" and all of its sections, lessons, enrollments and reviews will be permanently deleted. This can't be undone.`}
      />
    </>
  );
}
