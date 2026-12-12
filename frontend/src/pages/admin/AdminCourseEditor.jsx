import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';
import { api } from '../../api/client.js';
import { useApi } from '../../hooks/useApi.js';
import { useToast } from '../../hooks/useToast.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { AdminHeader } from '../../components/admin/AdminUI.jsx';
import CourseForm from '../../components/admin/CourseForm.jsx';
import CurriculumEditor from '../../components/admin/CurriculumEditor.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { PageLoader } from '../../components/ui/Spinner.jsx';
import { Badge } from '../../components/ui/Misc.jsx';
import Button from '../../components/ui/Button.jsx';

export default function AdminCourseEditor() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const toast = useToast();

  const refs = useApi(() => Promise.all([api.categories.list(), api.admin.instructors()]), []);
  const course = useApi(() => (isNew ? Promise.resolve(null) : api.admin.course(id)), [id]);
  useDocumentTitle(isNew ? 'New course' : course.data?.course?.title || 'Edit course');

  if (refs.loading || course.loading) return <PageLoader />;
  if (refs.error || course.error) return <ErrorState error={refs.error || course.error} onRetry={() => { refs.reload(); course.reload(); }} />;

  const [{ categories }, { instructors }] = refs.data;
  const current = course.data?.course;

  async function save(values) {
    try {
      if (isNew) {
        const res = await api.admin.createCourse(values);
        toast.success('Course created. Now add sections and lessons.');
        navigate(`/admin/courses/${res.course.id}`, { replace: true });
      } else {
        const res = await api.admin.updateCourse(id, values);
        course.setData((d) => ({ ...d, course: res.course }));
        toast.success('Course saved');
      }
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  }

  return (
    <>
      <Link to="/admin/courses" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> All courses</Link>
      <AdminHeader
        title={isNew ? 'Create a course' : current.title}
        description={isNew ? 'Start with the essentials. You can add the curriculum right after saving.' : <>Last updated {new Date(current.updatedAt).toLocaleString()} {!current.isPublished && <Badge tone="warning">Draft</Badge>}</>}
        actions={!isNew && <Button variant="secondary" icon={Eye} to={`/courses/${current.slug}`}>View course page</Button>}
      />
      <CourseForm key={current?.id || 'new'} course={current} categories={categories} instructors={instructors} onSubmit={save} submitLabel={isNew ? 'Create course' : 'Save changes'} />
      {!isNew && (
        <CurriculumEditor courseId={current.id} curriculum={course.data.curriculum} onChange={(curriculum) => course.setData((d) => ({ ...d, curriculum }))} />
      )}
    </>
  );
}
