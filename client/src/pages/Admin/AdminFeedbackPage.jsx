import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  MessageSquareText,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { adminFeedbackService } from '../../services/adminFeedbackService';
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_RATING_LABELS,
  FEEDBACK_STATUS_LABELS,
} from '../../utils/feedback';
import { formatRelativeTime, getApiErrorMessage } from '../../utils/formatters';

const STATUSES = Object.entries(FEEDBACK_STATUS_LABELS);

const categoryLabel = (category) =>
  FEEDBACK_CATEGORIES.find((option) => option.value === category)?.label || category;

const StatCard = ({ label, value, detail, icon: Icon }) => (
  <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-xs">
    <div className="flex items-center justify-between gap-2 text-[#65676B]">
      <span className="truncate text-xs font-medium">{label}</span>
      <Icon className="h-4 w-4 shrink-0 text-[#1877F2]" aria-hidden="true" />
    </div>
    <p className="mt-1 text-2xl font-bold text-[#1C1E21]">{value}</p>
    {detail && <p className="mt-1 text-xs text-[#65676B]">{detail}</p>}
  </div>
);

const BarRows = ({ rows, labelFor, valueFor, tone = 'bg-[#1877F2]' }) => {
  const max = Math.max(1, ...rows.map(valueFor));
  if (rows.length === 0) {
    return <p className="text-sm text-[#65676B]">No feedback data yet.</p>;
  }
  return (
    <ul className="space-y-2.5">
      {rows.map((row, index) => {
        const value = valueFor(row);
        return (
          <li key={`${labelFor(row)}-${index}`} className="min-w-0">
            <div className="mb-1 flex items-center justify-between gap-2 text-xs">
              <span className="truncate text-[#1C1E21]">{labelFor(row)}</span>
              <span className="shrink-0 font-semibold text-[#65676B]">{value}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#F0F2F5]">
              <div
                className={`h-full rounded-full ${tone}`}
                style={{ width: `${(value / max) * 100}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
};

function FeedbackTrend({ rows }) {
  const days = useMemo(() => {
    const counts = new Map(rows.map((row) => [row.date, Number(row.count)]));
    const today = new Date();
    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date(today);
      date.setUTCDate(date.getUTCDate() - (13 - index));
      const key = date.toISOString().slice(0, 10);
      return { date: key, count: counts.get(key) || 0 };
    });
  }, [rows]);
  const max = Math.max(1, ...days.map((day) => day.count));

  return (
    <div className="overflow-x-auto no-scrollbar">
      <div className="grid min-w-[260px] grid-cols-7 gap-x-1.5 gap-y-2">
        {days.map((day) => (
          <div key={day.date} className="flex min-w-0 flex-col items-center gap-1">
            <div
              className="flex h-20 w-full items-end justify-center rounded-t bg-[#F0F2F5]"
              title={`${day.count} submissions`}
            >
              <div
                className="w-full rounded-t bg-[#1877F2]"
                style={{ height: `${day.count ? Math.max(5, (day.count / max) * 100) : 0}%` }}
              />
            </div>
            <span className="text-[9px] text-[#65676B] whitespace-nowrap">
              {new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, {
                month: 'numeric',
                day: 'numeric',
              })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminFeedbackPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    rating: '',
    search: '',
    sort: 'newest',
    page: 1,
    limit: 10,
  });
  const [selectedId, setSelectedId] = useState(null);
  const [responseDraft, setResponseDraft] = useState('');

  const statisticsQuery = useQuery({
    queryKey: ['admin-feedback-statistics'],
    queryFn: adminFeedbackService.getStatistics,
  });
  const listQuery = useQuery({
    queryKey: ['admin-feedback', filters],
    queryFn: () =>
      adminFeedbackService.list({
        ...filters,
        category: filters.category || undefined,
        status: filters.status || undefined,
        rating: filters.rating || undefined,
        search: filters.search.trim() || undefined,
      }),
  });
  const detailQuery = useQuery({
    queryKey: ['admin-feedback-detail', selectedId],
    queryFn: () => adminFeedbackService.get(selectedId),
    enabled: Boolean(selectedId),
  });

  useEffect(() => {
    setResponseDraft(detailQuery.data?.adminResponse || '');
  }, [detailQuery.data]);

  const invalidateFeedback = async (feedbackId) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-feedback'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-feedback-statistics'] }),
      feedbackId
        ? queryClient.invalidateQueries({ queryKey: ['admin-feedback-detail', feedbackId] })
        : Promise.resolve(),
    ]);
  };

  const statusMutation = useMutation({
    mutationFn: ({ feedbackId, status }) =>
      adminFeedbackService.updateStatus(feedbackId, status),
    onSuccess: async (_feedback, variables) => {
      toast.success('Feedback status updated');
      await invalidateFeedback(variables.feedbackId);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const responseMutation = useMutation({
    mutationFn: ({ feedbackId, response }) =>
      adminFeedbackService.respond(feedbackId, response),
    onSuccess: async (_feedback, variables) => {
      toast.success('Response sent');
      await invalidateFeedback(variables.feedbackId);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: adminFeedbackService.delete,
    onSuccess: async (_result, feedbackId) => {
      toast.success('Feedback deleted');
      setSelectedId(null);
      await invalidateFeedback(feedbackId);
      await queryClient.removeQueries({ queryKey: ['admin-feedback-detail', feedbackId] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const statistics = statisticsQuery.data;
  const list = listQuery.data;
  const rows = list?.feedback || [];
  const pagination = list?.pagination;
  const isInitialLoading = statisticsQuery.isLoading || listQuery.isLoading;

  const setFilter = (key, value) =>
    setFilters((current) => ({ ...current, [key]: value, page: 1 }));

  const renderAnalytics = () => {
    if (statisticsQuery.isLoading) {
      return (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-xl border border-gray-200 bg-white"
            />
          ))}
        </div>
      );
    }

    if (statisticsQuery.isError || !statistics) {
      return (
        <div className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">
          <p>Feedback analytics could not be loaded.</p>
          <button
            type="button"
            onClick={() => statisticsQuery.refetch()}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="mb-3 text-sm font-bold text-[#1C1E21]">Rating distribution</h2>
          <BarRows
            rows={statistics.ratingDistribution}
            labelFor={(row) => `${row.rating} star${row.rating === 1 ? '' : 's'} · ${FEEDBACK_RATING_LABELS[row.rating]}`}
            valueFor={(row) => row.count}
            tone="bg-amber-400"
          />
        </section>
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="mb-3 text-sm font-bold text-[#1C1E21]">Feedback by category</h2>
          <BarRows
            rows={statistics.feedbackByCategory}
            labelFor={(row) => categoryLabel(row.category)}
            valueFor={(row) => row.count}
          />
        </section>
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="mb-3 text-sm font-bold text-[#1C1E21]">Status distribution</h2>
          <BarRows
            rows={statistics.statusDistribution}
            labelFor={(row) => FEEDBACK_STATUS_LABELS[row.status] || row.status}
            valueFor={(row) => row.count}
            tone="bg-emerald-500"
          />
        </section>
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="mb-1 text-sm font-bold text-[#1C1E21]">Submissions over the last 14 days</h2>
          <p className="mb-3 text-xs text-[#65676B]">Daily totals from saved feedback records.</p>
          <FeedbackTrend rows={statistics.submissionsOverTime} />
        </section>
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 md:col-span-2">
          <h2 className="mb-3 text-sm font-bold text-[#1C1E21]">
            Most common improvement requests
          </h2>
          {statistics.commonImprovementSuggestions.length === 0 ? (
            <p className="text-sm text-[#65676B]">No improvement suggestions have been submitted.</p>
          ) : (
            <ol className="space-y-2">
              {statistics.commonImprovementSuggestions.map((suggestion, index) => (
                <li
                  key={`${suggestion.suggestion}-${index}`}
                  className="flex items-start justify-between gap-3 border-b border-gray-100 pb-2 last:border-0"
                >
                  <span className="min-w-0 whitespace-pre-wrap break-words text-sm text-[#1C1E21]">
                    {suggestion.suggestion}
                  </span>
                  <span className="shrink-0 rounded-full bg-[#F0F2F5] px-2 py-0.5 text-xs font-semibold text-[#65676B]">
                    {suggestion.count}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-2 text-xs text-[#65676B]">
            Suggestions are grouped by matching text, ignoring letter case and surrounding spaces.
          </p>
        </section>
      </div>
    );
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#65676B]">
            <Link to="/admin" className="hover:text-[#1877F2] hover:underline">
              Admin Dashboard
            </Link>
            {' / '}
            Feedback
          </p>
          <h1 className="mt-1 text-xl font-bold text-[#1C1E21]">Feedback Management</h1>
        </div>
        <MessageSquareText className="h-6 w-6 text-[#1877F2]" aria-hidden="true" />
      </div>

      {isInitialLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-xl border border-gray-200 bg-white"
            />
          ))}
        </div>
      ) : statisticsQuery.isError ? (
        <div className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">
          Feedback summary could not be loaded.
          <button
            type="button"
            onClick={() => statisticsQuery.refetch()}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard label="Total Feedback" value={statistics.totalFeedback} icon={MessageSquareText} />
          <StatCard label="Pending Feedback" value={statistics.pendingFeedback} icon={BarChart3} />
          <StatCard label="Under Review" value={statistics.underReviewFeedback} icon={BarChart3} />
          <StatCard label="Resolved Feedback" value={statistics.resolvedFeedback} icon={BarChart3} />
          <StatCard
            label="Average User Rating"
            value={
              statistics.averageRating === null
                ? '—'
                : `${statistics.averageRating.toFixed(1)}/5`
            }
            detail={statistics.averageRating === null ? 'No ratings yet' : 'From rated feedback'}
            icon={Star}
          />
        </div>
      )}

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#1877F2]" aria-hidden="true" />
          <h2 className="text-base font-bold text-[#1C1E21]">Feedback Analytics</h2>
        </div>
        {renderAnalytics()}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-[#1C1E21]">All Feedback</h2>
          <p className="text-sm text-[#65676B]">
            Review submissions, update their status, and respond privately.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 rounded-xl border border-gray-200 bg-white p-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="relative min-w-0 xl:col-span-2">
            <span className="sr-only">Search title or message</span>
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65676B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.search}
              onChange={(event) => setFilter('search', event.target.value)}
              placeholder="Search title or message"
              className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
          </label>
          <label>
            <span className="sr-only">Filter by category</span>
            <select
              value={filters.category}
              onChange={(event) => setFilter('category', event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            >
              <option value="">All categories</option>
              {FEEDBACK_CATEGORIES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by status</span>
            <select
              value={filters.status}
              onChange={(event) => setFilter('status', event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            >
              <option value="">All statuses</option>
              {STATUSES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by rating</span>
            <select
              value={filters.rating}
              onChange={(event) => setFilter('rating', event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            >
              <option value="">All ratings</option>
              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} star{rating === 1 ? '' : 's'}
                </option>
              ))}
            </select>
          </label>
          <label className="sm:col-span-2 xl:col-span-1">
            <span className="sr-only">Sort by submission date</span>
            <select
              value={filters.sort}
              onChange={(event) => setFilter('sort', event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
        </div>

        {listQuery.isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-xl border border-gray-200 bg-white"
              />
            ))}
          </div>
        ) : listQuery.isError ? (
          <div className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">
            <p>Feedback submissions could not be loaded.</p>
            <button
              type="button"
              onClick={() => listQuery.refetch()}
              className="mt-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
            <MessageSquareText className="mx-auto h-8 w-8 text-[#65676B]" aria-hidden="true" />
            <p className="mt-2 font-semibold text-[#1C1E21]">No feedback matches these filters.</p>
            <p className="mt-1 text-sm text-[#65676B]">Try changing or clearing the filters.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {rows.map((feedback) => (
              <article
                key={feedback.id}
                className={`min-w-0 rounded-xl border bg-white p-4 ${
                  selectedId === feedback.id ? 'border-[#1877F2]/50' : 'border-gray-200'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs text-[#65676B]">
                      {feedback.user?.fullName || 'Anonymous'} · {categoryLabel(feedback.category)} ·{' '}
                      {formatRelativeTime(feedback.createdAt)}
                    </p>
                    <h3 className="mt-1 break-words font-semibold text-[#1C1E21]">
                      {feedback.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#65676B]">
                      {feedback.rating && (
                        <span className="inline-flex items-center gap-1 text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          {feedback.rating}/5
                        </span>
                      )}
                      <span>
                        Status: {FEEDBACK_STATUS_LABELS[feedback.status] || feedback.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="sr-only" htmlFor={`feedback-status-${feedback.id}`}>
                      Update status for {feedback.title}
                    </label>
                    <select
                      id={`feedback-status-${feedback.id}`}
                      value={feedback.status}
                      disabled={statusMutation.isPending}
                      onChange={(event) =>
                        statusMutation.mutate({
                          feedbackId: feedback.id,
                          status: event.target.value,
                        })
                      }
                      className="min-h-[36px] rounded-lg border border-gray-200 bg-white px-2 text-xs font-semibold text-[#1C1E21] focus:outline-none focus:ring-2 focus:ring-[#1877F2] disabled:opacity-60"
                    >
                      {STATUSES.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedId((current) => (current === feedback.id ? null : feedback.id))
                      }
                      className="min-h-[36px] rounded-lg bg-[#F0F2F5] px-3 text-xs font-semibold text-[#1877F2] hover:bg-blue-50"
                    >
                      {selectedId === feedback.id ? 'Close details' : 'View details'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white p-3">
            <p className="text-xs text-[#65676B]">
              Page {pagination.page} of {pagination.totalPages} · {pagination.total} submissions
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={filters.page <= 1 || listQuery.isFetching}
                onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold text-[#1C1E21] disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                disabled={filters.page >= pagination.totalPages || listQuery.isFetching}
                onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-gray-200 px-3 text-xs font-semibold text-[#1C1E21] disabled:opacity-50"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {selectedId && (
        <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
          {detailQuery.isLoading ? (
            <div className="h-48 animate-pulse rounded-lg bg-[#F0F2F5]" />
          ) : detailQuery.isError ? (
            <div className="text-sm text-rose-700">
              <p>Feedback details could not be loaded.</p>
              <button
                type="button"
                onClick={() => detailQuery.refetch()}
                className="mt-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          ) : detailQuery.data ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs text-[#65676B]">
                    {detailQuery.data.user?.fullName || 'Anonymous'} ·{' '}
                    {categoryLabel(detailQuery.data.category)} ·{' '}
                    {new Date(detailQuery.data.createdAt).toLocaleString()}
                  </p>
                  <h2 className="mt-1 break-words text-lg font-bold text-[#1C1E21]">
                    {detailQuery.data.title}
                  </h2>
                </div>
                {detailQuery.data.rating && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
                    <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                    {detailQuery.data.rating}/5 · {FEEDBACK_RATING_LABELS[detailQuery.data.rating]}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#65676B]">
                  Detailed feedback
                </h3>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#1C1E21]">
                  {detailQuery.data.message}
                </p>
              </div>
              {detailQuery.data.improvementSuggestion && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wide text-[#65676B]">
                    Improvement suggestion
                  </h3>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#1C1E21]">
                    {detailQuery.data.improvementSuggestion}
                  </p>
                </div>
              )}
              <p className="text-xs text-[#65676B]">
                Contact permission:{' '}
                {detailQuery.data.contactPermission ? 'User agreed to be contacted' : 'Not given'}
                {detailQuery.data.user?.fullName
                  ? ' · Account email is private and is not shown here'
                  : ' · Anonymous feedback has no contact details'}
              </p>

              <form
                className="space-y-2 border-t border-gray-100 pt-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  responseMutation.mutate({
                    feedbackId: detailQuery.data.id,
                    response: responseDraft,
                  });
                }}
              >
                <label
                  htmlFor="admin-feedback-response"
                  className="block text-sm font-semibold text-[#1C1E21]"
                >
                  Administrator response
                </label>
                <textarea
                  id="admin-feedback-response"
                  value={responseDraft}
                  onChange={(event) => setResponseDraft(event.target.value)}
                  rows={4}
                  maxLength={2000}
                  placeholder="Write a private response visible only to the feedback owner."
                  className="w-full resize-y rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-[#65676B]">
                    {detailQuery.data.user
                      ? 'The user will receive an in-app notification.'
                      : 'Anonymous feedback cannot receive a notification.'}
                  </p>
                  <button
                    type="submit"
                    disabled={
                      responseMutation.isPending ||
                      !responseDraft.trim() ||
                      responseDraft.length > 2000
                    }
                    className="min-h-[38px] rounded-lg bg-[#1877F2] px-4 text-sm font-semibold text-white hover:bg-[#166FE5] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {responseMutation.isPending ? 'Saving...' : 'Save Response'}
                  </button>
                </div>
              </form>

              <div className="border-t border-gray-100 pt-3">
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => {
                    if (window.confirm('Delete this feedback permanently?')) {
                      deleteMutation.mutate(detailQuery.data.id);
                    }
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete feedback
                </button>
              </div>
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}
