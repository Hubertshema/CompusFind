import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  CheckCircle2,
  Eye,
  FolderTree,
  Heart,
  Package,
  ShieldAlert,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { DashboardSkeleton } from '../../components/skeletons';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { adminService } from '../../services/adminService';
import { itemService } from '../../services/itemService';
import { formatRelativeTime, getApiErrorMessage } from '../../utils/formatters';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'users', label: 'Users' },
  { id: 'items', label: 'Items' },
  { id: 'categories', label: 'Categories' },
  { id: 'campuses', label: 'Campuses' },
  { id: 'reports', label: 'Reports' },
];

export default function AdminPage() {
  const [tab, setTab] = useState('overview');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCampusName, setNewCampusName] = useState('');
  const [newCampusCode, setNewCampusCode] = useState('');
  const [itemToDelete, setItemToDelete] = useState(null);
  const queryClient = useQueryClient();

  const { data: statsData, isLoading: loadingStats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: adminService.getStats,
  });

  const { data: usersData } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => adminService.listUsers({ limit: 30 }),
    enabled: tab === 'users',
  });

  const { data: itemsData } = useQuery({
    queryKey: ['admin-items'],
    queryFn: () => itemService.list({ limit: 30 }),
    enabled: tab === 'items',
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: adminService.listCategories,
    enabled: tab === 'categories',
  });

  const { data: campuses = [] } = useQuery({
    queryKey: ['admin-campuses'],
    queryFn: adminService.listCampuses,
    enabled: tab === 'campuses',
  });

  const { data: reportsData } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: () => adminService.listReports({ limit: 30 }),
    enabled: tab === 'reports',
  });

  const userStatusMutation = useMutation({
    mutationFn: ({ userId, status }) => adminService.updateUserStatus(userId, status),
    onSuccess: () => {
      toast.success('User status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteItemMutation = useMutation({
    mutationFn: (id) => itemService.remove(id),
    onSuccess: () => {
      toast.success('Item deleted');
      setItemToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['admin-items'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const createCategoryMutation = useMutation({
    mutationFn: (name) => adminService.createCategory({ name }),
    onSuccess: () => {
      toast.success('Category created');
      setNewCategoryName('');
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const createCampusMutation = useMutation({
    mutationFn: (payload) => adminService.createCampus(payload),
    onSuccess: () => {
      toast.success('Campus created');
      setNewCampusName('');
      setNewCampusCode('');
      queryClient.invalidateQueries({ queryKey: ['admin-campuses'] });
      queryClient.invalidateQueries({ queryKey: ['campuses'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const reviewReportMutation = useMutation({
    mutationFn: ({ reportId, status }) => adminService.reviewReport(reportId, { status }),
    onSuccess: () => {
      toast.success('Report updated');
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  if (loadingStats) {
    return <DashboardSkeleton />;
  }

  const stats = statsData?.stats || {};
  const engagement = statsData?.engagement || {};
  const recentActivities = statsData?.recentActivities || [];

  const statCards = [
    { label: 'Registered Students', value: stats.totalStudents ?? 0, icon: Users },
    { label: 'Total Lost Reports', value: stats.totalLostReports ?? 0, icon: Package },
    { label: 'Total Found Reports', value: stats.totalFoundReports ?? 0, icon: Package },
    { label: 'Recovered / Returned', value: stats.recoveredItems ?? 0, icon: CheckCircle2 },
    { label: 'Open Reports', value: stats.openReports ?? 0, icon: FolderTree },
    { label: 'Pending Claims', value: stats.pendingClaims ?? 0, icon: ShieldAlert },
    { label: 'Total Posts', value: stats.totalPosts ?? 0, icon: Package },
    { label: 'Total Likes', value: stats.totalLikes ?? 0, icon: Heart },
    { label: 'Total Views', value: stats.totalViews ?? 0, icon: Eye },
  ];

  return (
    <div className="space-y-4 w-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-bold text-[#1C1E21]">Admin Dashboard</h1>
        <span className="text-xs font-semibold text-[#65676B] shrink-0">
          Pending Moderation: {stats.pendingModerationReports ?? 0}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
              tab === t.id
                ? 'bg-[#1877F2] text-white'
                : 'bg-white text-[#65676B] border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {statCards.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="bg-white rounded-xl border border-gray-200 p-4 space-y-1.5 shadow-xs min-w-0"
              >
                <div className="flex items-center justify-between gap-2 text-[#65676B]">
                  <span className="text-xs font-medium truncate">{label}</span>
                  <Icon className="w-4 h-4 text-[#1877F2] shrink-0" />
                </div>
                <p className="text-2xl font-bold text-[#1C1E21]">{value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
            <h2 className="font-bold text-sm text-[#1C1E21]">Post Engagement</h2>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {[
                {
                  title: 'Most Liked Posts',
                  posts: engagement.mostLikedPosts || [],
                  countLabel: 'likes',
                  countKey: 'likeCount',
                  Icon: Heart,
                },
                {
                  title: 'Most Viewed Posts',
                  posts: engagement.mostViewedPosts || [],
                  countLabel: 'views',
                  countKey: 'viewCount',
                  Icon: Eye,
                },
              ].map(({ title, posts, countLabel, countKey, Icon }) => (
                <section key={title} className="min-w-0">
                  <h3 className="mb-2 text-xs font-semibold text-[#65676B]">{title}</h3>
                  {posts.length === 0 ? (
                    <p className="text-sm text-[#65676B]">No posts yet.</p>
                  ) : (
                    <ol className="divide-y divide-gray-100">
                      {posts.map((post) => (
                        <li
                          key={post.id}
                          className="flex items-center justify-between gap-3 py-2"
                        >
                          <Link
                            to={`/items/${post.id}`}
                            className="min-w-0 truncate text-sm font-medium text-[#1C1E21] hover:text-[#1877F2]"
                          >
                            {post.title}
                          </Link>
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-[#65676B]">
                            <Icon className="h-3.5 w-3.5" />
                            {Number(post[countKey] || 0)} {countLabel}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
            <h2 className="font-bold text-sm text-[#1C1E21]">Recent Activity</h2>
            {recentActivities.length === 0 ? (
              <p className="text-sm text-[#65676B]">No recent reports yet.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentActivities.map((act) => (
                  <div
                    key={act.id}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/items/${act.id}`}
                        className="font-semibold text-sm text-[#1C1E21] hover:text-[#1877F2] break-words block"
                      >
                        {act.title}
                      </Link>
                      <p className="text-xs text-[#65676B] break-words">
                        {act.reporter?.fullName} · {act.type} · {act.status}
                      </p>
                    </div>
                    <span className="text-xs text-[#65676B] shrink-0">
                      {formatRelativeTime(act.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {(usersData?.users || []).map((u) => (
            <div
              key={u.id}
              className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[#1C1E21] break-words">{u.fullName}</p>
                <p className="text-xs text-[#65676B] break-all">
                  {u.email} · {u.role} · {u.status}
                </p>
              </div>
              {u.role !== 'ADMIN' && (
                <button
                  type="button"
                  onClick={() =>
                    userStatusMutation.mutate({
                      userId: u.id,
                      status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                    })
                  }
                  className={`self-start sm:self-center px-3.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold shrink-0 transition ${
                    u.status === 'ACTIVE'
                      ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {u.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Items */}
      {tab === 'items' && (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {(itemsData?.items || []).map((item) => (
            <div key={item.id} className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <Link
                  to={`/items/${item.id}`}
                  className="font-semibold text-sm text-[#1C1E21] hover:text-[#1877F2] break-words block"
                >
                  {item.title}
                </Link>
                <p className="text-xs text-[#65676B] break-words">
                  {item.type} · {item.status} · {item.location}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Delete ${item.title}`}
                onClick={() => setItemToDelete(item)}
                className="p-2.5 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 shrink-0 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Categories */}
      {tab === 'categories' && (
        <div className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newCategoryName.trim()) createCategoryMutation.mutate(newCategoryName.trim());
            }}
            className="bg-white rounded-xl border border-gray-200 p-3.5 sm:p-4 flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category name..."
              className="flex-1 min-w-0 min-h-[42px] px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
            <button
              type="submit"
              disabled={createCategoryMutation.isPending}
              className="w-full sm:w-auto px-5 py-2 min-h-[42px] rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold transition"
            >
              Add
            </button>
          </form>

          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {categories.map((cat) => (
              <div key={cat.id} className="p-3.5 flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[#1C1E21] break-words min-w-0">
                  {cat.name}
                </span>
                <span className="text-xs text-[#65676B] shrink-0">
                  {cat.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Campuses */}
      {tab === 'campuses' && (
        <div className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newCampusName.trim() && newCampusCode.trim()) {
                createCampusMutation.mutate({
                  name: newCampusName.trim(),
                  code: newCampusCode.trim(),
                });
              }
            }}
            className="bg-white rounded-xl border border-gray-200 p-3.5 sm:p-4 flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={newCampusName}
              onChange={(e) => setNewCampusName(e.target.value)}
              placeholder="Campus name..."
              className="flex-1 min-w-0 min-h-[42px] px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
            <input
              type="text"
              value={newCampusCode}
              onChange={(e) => setNewCampusCode(e.target.value)}
              placeholder="Code (e.g. WEST)"
              className="w-full sm:w-36 min-h-[42px] px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
            <button
              type="submit"
              disabled={createCampusMutation.isPending}
              className="w-full sm:w-auto px-4 py-2 min-h-[42px] rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold whitespace-nowrap transition"
            >
              Add Campus
            </button>
          </form>

          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {campuses.map((c) => (
              <div key={c.id} className="p-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Building2 className="w-4 h-4 text-[#1877F2] shrink-0" />
                  <span className="font-semibold text-sm text-[#1C1E21] break-words">
                    {c.name} ({c.code})
                  </span>
                </div>
                <span className="text-xs text-[#65676B] shrink-0">
                  {c.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Moderation Reports */}
      {tab === 'reports' && (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {(reportsData?.reports || []).length === 0 ? (
            <p className="p-6 text-center text-sm text-[#65676B]">No moderation reports yet.</p>
          ) : (
            (reportsData?.reports || []).map((rep) => (
              <div key={rep.id} className="p-3.5 sm:p-4 space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-[#1C1E21] break-words min-w-0">
                    {rep.targetType} · {rep.reason}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F0F2F5] text-xs font-bold shrink-0">
                    {rep.status}
                  </span>
                </div>
                {rep.details && (
                  <p className="text-xs text-[#65676B] break-words">{rep.details}</p>
                )}
                {rep.status === 'PENDING' && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        reviewReportMutation.mutate({ reportId: rep.id, status: 'RESOLVED' })
                      }
                      className="inline-flex items-center gap-1 px-3.5 py-2 min-h-[36px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        reviewReportMutation.mutate({ reportId: rep.id, status: 'DISMISSED' })
                      }
                      className="inline-flex items-center gap-1 px-3.5 py-2 min-h-[36px] rounded-lg bg-gray-200 hover:bg-gray-300 text-[#1C1E21] text-xs font-semibold transition"
                    >
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(itemToDelete)}
        title="Delete item report?"
        message={
          itemToDelete
            ? `Permanently delete "${itemToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Report"
        isPending={deleteItemMutation.isPending}
        onConfirm={() => itemToDelete && deleteItemMutation.mutate(itemToDelete.id)}
        onCancel={() => setItemToDelete(null)}
      />
    </div>
  );
}
