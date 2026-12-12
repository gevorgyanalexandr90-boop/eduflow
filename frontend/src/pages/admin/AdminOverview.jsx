import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CircleCheck, DollarSign, GraduationCap, Plus, Users } from 'lucide-react';
import { api } from '../../api/client.js';
import { useApi } from '../../hooks/useApi.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { AdminHeader, KpiCard } from '../../components/admin/AdminUI.jsx';
import { AreaChart, DonutChart } from '../../components/charts/Charts.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { Avatar, Badge } from '../../components/ui/Misc.jsx';
import { Skeleton } from '../../components/ui/Spinner.jsx';
import Button from '../../components/ui/Button.jsx';
import CourseCover from '../../components/course/CourseCover.jsx';
import { formatCurrency, formatDate, formatNumber, timeAgo } from '../../utils/format.js';

const METRICS = {
  enrollments: { label: 'Enrollments', color: '#635BFF', format: (v) => formatNumber(v) },
  revenue: { label: 'Revenue', color: '#00C9A7', format: (v) => formatCurrency(v) },
  signups: { label: 'Sign-ups', color: '#F59E0B', format: (v) => formatNumber(v) },
};
const PLAN_COLORS = { free: '#C7CAD9', pro: '#635BFF', premium: '#171827' };

export default function AdminOverview() {
  useDocumentTitle('Admin overview');
  const { data, loading, error, reload } = useApi(() => api.admin.stats(), []);
  const [metric, setMetric] = useState('enrollments');

  const series = useMemo(
    () =>
      (data?.daily || []).map((d) => ({
        label: formatDate(`${d.date}T12:00:00Z`, { month: 'short', day: 'numeric' }),
        value: d[metric],
      })),
    [data, metric]
  );

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading && !data) {
    return (
      <>
        <Skeleton height={44} width="30%" />
        <div className="kpi-grid">{[0, 1, 2, 3].map((i) => <Skeleton key={i} height={120} radius={16} />)}</div>
        <Skeleton height={340} radius={20} />
      </>
    );
  }

  const { totals, topCourses, byCategory, plans, recentEnrollments } = data;
  const completionRate = totals.enrollments ? Math.round((totals.completions / totals.enrollments) * 100) : 0;
  const periodTotal = series.reduce((s, d) => s + d.value, 0);

  return (
    <>
      <AdminHeader
        title="Platform overview"
        description={`Live figures from the database, updated ${formatDate(new Date().toISOString(), { weekday: 'long', month: 'long', day: 'numeric' })}.`}
        actions={<Button icon={Plus} to="/admin/courses/new">New course</Button>}
      />

      <div className="kpi-grid">
        <KpiCard icon={Users} label="Students" value={formatNumber(totals.students)} sub={`+${totals.new_students_30d} in the last 30 days`} />
        <KpiCard icon={DollarSign} label="Course revenue" value={formatCurrency(totals.revenue)} sub={`${formatCurrency(totals.revenue_30d)} in the last 30 days`} color="#00C9A7" />
        <KpiCard icon={GraduationCap} label="Enrollments" value={formatNumber(totals.enrollments)} sub={`+${totals.enrollments_30d} in the last 30 days`} color="#0EA5E9" />
        <KpiCard icon={CircleCheck} label="Completion rate" value={`${completionRate}%`} sub={`${formatNumber(totals.lessons_completed)} lessons completed`} color="#F59E0B" />
      </div>

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>{METRICS[metric].label} over the last 30 days</h2>
            <p>{METRICS[metric].format(periodTotal)} in total</p>
          </div>
          <div className="segmented" role="radiogroup" aria-label="Metric">
            {Object.entries(METRICS).map(([key, m]) => (
              <button key={key} role="radio" aria-checked={metric === key} className={metric === key ? 'is-active' : ''} onClick={() => setMetric(key)}>
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <AreaChart data={series} color={METRICS[metric].color} formatValue={METRICS[metric].format} height={260} />
      </section>

      <div className="admin-grid">
        <section className="panel">
          <div className="panel__head">
            <h2>Top courses</h2>
            <Link to="/admin/courses" className="link-btn">Manage courses</Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Course</th><th className="num">Enrollments</th><th className="num">Completed</th><th className="num">Revenue</th></tr>
              </thead>
              <tbody>
                {topCourses.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="cell-course">
                        <CourseCover course={{ id: c.id, theme: c.theme, category: { color: c.color } }} size="xs" showIcon={false} />
                        <div>
                          <Link to={`/admin/courses/${c.id}`}>{c.title}</Link>
                          <span>{c.category}</span>
                        </div>
                      </div>
                    </td>
                    <td className="num">{c.enrollments}</td>
                    <td className="num">{c.completions}</td>
                    <td className="num">{formatCurrency(c.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <h2>Enrollments by category</h2>
          <DonutChart data={byCategory} centerLabel="enrollments" />
        </section>

        <section className="panel">
          <h2>Students by plan</h2>
          <ul className="plan-bars">
            {plans.map((p) => {
              const total = plans.reduce((s, x) => s + x.value, 0);
              const pct = total ? Math.round((p.value / total) * 100) : 0;
              return (
                <li key={p.plan}>
                  <div><span className="plan-bars__name">{p.plan}</span><strong>{p.value}</strong></div>
                  <span className="plan-bars__track"><span style={{ width: `${pct}%`, background: PLAN_COLORS[p.plan] }} /></span>
                </li>
              );
            })}
          </ul>
          <p className="text-muted">{totals.subscribers} paying subscribers across Pro and Premium.</p>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2>Recent enrollments</h2>
            <Link to="/admin/students" className="link-btn">All students</Link>
          </div>
          <ul className="activity-feed">
            {recentEnrollments.map((e) => (
              <li key={e.id}>
                <Avatar name={e.user_name} color={e.avatar_color} size={34} />
                <div>
                  <p><strong>{e.user_name}</strong> enrolled in <Link to={`/courses/${e.course_slug}`}>{e.course_title}</Link></p>
                  <span>{timeAgo(e.enrolled_at)}</span>
                </div>
                {e.amount_paid > 0 ? <Badge tone="accent">{formatCurrency(e.amount_paid)}</Badge> : <Badge>{e.access_type}</Badge>}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="admin-footnote"><BookOpen size={14} aria-hidden="true" /> {totals.published_courses} of {totals.courses} courses published, {totals.lessons} lessons across {totals.categories} categories.</p>
    </>
  );
}
