import { useState } from 'react';
import { Search, Trash2, UserX } from 'lucide-react';
import { api } from '../../api/client.js';
import { useApi } from '../../hooks/useApi.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useToast } from '../../hooks/useToast.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { AdminHeader } from '../../components/admin/AdminUI.jsx';
import { EmptyState, ErrorState } from '../../components/ui/Feedback.jsx';
import { Avatar, Pagination } from '../../components/ui/Misc.jsx';
import { ConfirmDialog } from '../../components/ui/Modal.jsx';
import { Skeleton } from '../../components/ui/Spinner.jsx';
import { formatCurrency, formatDate, timeAgo } from '../../utils/format.js';

export default function AdminStudents() {
  useDocumentTitle('Students');
  const { user: me } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounce(search.trim(), 300);
  const { data, loading, error, reload, setData } = useApi(() => api.admin.users({ search: q, role, page, limit: 12 }), [q, role, page]);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function update(user, changes) {
    try {
      const res = await api.admin.updateUser(user.id, changes);
      setData((d) => ({ ...d, users: d.users.map((u) => (u.id === user.id ? { ...u, ...res.user } : u)) }));
      toast.success(`${user.name} updated`);
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      const res = await api.admin.deleteUser(toDelete.id);
      toast.success(res.message);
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
      <AdminHeader title="Students" description="Everyone with an EduFlow account. Change roles and plans, or remove accounts." />

      <div className="toolbar">
        <div className="toolbar__search">
          <Search size={18} aria-hidden="true" />
          <input type="search" placeholder="Search by name or email" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} aria-label="Search users" />
        </div>
        <div className="segmented" role="radiogroup" aria-label="Role">
          {[['', 'All'], ['student', 'Students'], ['instructor', 'Instructors'], ['admin', 'Admins']].map(([v, l]) => (
            <button key={v || 'all'} role="radio" aria-checked={role === v} className={role === v ? 'is-active' : ''} onClick={() => { setRole(v); setPage(1); }}>{l}</button>
          ))}
        </div>
        {data && <span className="toolbar__count">{data.pagination.total} accounts</span>}
      </div>

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <Skeleton height={480} radius={20} />
      ) : data.users.length === 0 ? (
        <EmptyState icon={UserX} title="No accounts found">Try a different name or email, or clear the role filter.</EmptyState>
      ) : (
        <>
          <div className={`panel panel--flush ${loading ? 'is-refreshing' : ''}`}>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Plan</th>
                    <th className="num">Courses</th>
                    <th className="num">Lessons done</th>
                    <th className="num">Spent</th>
                    <th>Joined</th>
                    <th>Last active</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="cell-user">
                          <Avatar name={u.name} color={u.avatar_color} size={36} />
                          <div>
                            <strong>{u.name}{u.id === me.id && <span className="text-faint"> (you)</span>}</strong>
                            <span>{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <select className="input select input--sm" value={u.role} disabled={u.id === me.id} onChange={(e) => update(u, { role: e.target.value })} aria-label={`Role for ${u.name}`}>
                          <option value="student">Student</option>
                          <option value="instructor">Instructor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        <select className="input select input--sm" value={u.plan} onChange={(e) => update(u, { plan: e.target.value })} aria-label={`Plan for ${u.name}`}>
                          <option value="free">Free</option>
                          <option value="pro">Pro</option>
                          <option value="premium">Premium</option>
                        </select>
                      </td>
                      <td className="num">{u.enrollments}</td>
                      <td className="num">{u.lessons_completed}</td>
                      <td className="num">{formatCurrency(u.total_spent)}</td>
                      <td>{formatDate(u.created_at)}</td>
                      <td className="text-muted">{timeAgo(u.last_login_at)}</td>
                      <td>
                        <button className="icon-btn icon-btn--danger" disabled={u.id === me.id} onClick={() => setToDelete(u)} aria-label={`Delete ${u.name}`} title="Delete account">
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this account?"
        confirmLabel="Delete account"
        message={toDelete && `${toDelete.name} (${toDelete.email}) will lose access, and their enrollments and progress will be permanently deleted. This can't be undone.`}
      />
    </>
  );
}
