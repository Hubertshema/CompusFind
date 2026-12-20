import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquarePlus, Pencil, Star, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { NotificationSkeleton } from '../../components/skeletons';
import { useAuth } from '../../context/AuthContext';
import { feedbackService } from '../../services/feedbackService';
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_RATING_LABELS,
  FEEDBACK_STATUS_LABELS,
} from '../../utils/feedback';
import { formatRelativeTime, getApiErrorMessage } from '../../utils/formatters';

const feedbackSchema = z.object({
  category: z.enum(FEEDBACK_CATEGORIES.map(({ value }) => value)),
  rating: z.number().int().min(1).max(5).nullable(),
  title: z.string().trim().min(3, 'Please enter a title').max(160),
  message: z.string().trim().min(10, 'Please provide at least 10 characters of detail').max(5000),
  improvementSuggestion: z.string().trim().max(3000).optional(),
  contactPermission: z.boolean(),
});

const defaultValues = {
  category: 'GENERAL_FEEDBACK',
  rating: null,
  title: '',
  message: '',
  improvementSuggestion: '',
  contactPermission: false,
};

const categoryLabel = (category) =>
  FEEDBACK_CATEGORIES.find((option) => option.value === category)?.label || category;

const statusClassName = (status) => {
  if (status === 'RESOLVED') return 'bg-emerald-50 text-emerald-700';
  if (status === 'REJECTED') return 'bg-rose-50 text-rose-700';
  if (status === 'IN_PROGRESS') return 'bg-blue-50 text-blue-700';
  if (status === 'UNDER_REVIEW') return 'bg-amber-50 text-amber-700';
  return 'bg-gray-100 text-[#65676B]';
};

export default function FeedbackPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState(searchParams.get('feedbackId'));
  const [editingId, setEditingId] = useState(null);
  const queryClient = useQueryClient();
  const form = useForm({
    resolver: zodResolver(feedbackSchema),
    defaultValues,
  });
  const selectedRating = form.watch('rating');

  useEffect(() => {
    const feedbackId = searchParams.get('feedbackId');
    if (feedbackId) setSelectedId(feedbackId);
  }, [searchParams]);

  const myFeedbackQuery = useQuery({
    queryKey: ['my-feedback'],
    queryFn: () => feedbackService.listMine(),
    enabled: isAuthenticated,
  });

  const detailQuery = useQuery({
    queryKey: ['my-feedback-detail', selectedId],
    queryFn: () => feedbackService.getMine(selectedId),
    enabled: Boolean(isAuthenticated && selectedId),
  });

  const submitMutation = useMutation({
    mutationFn: ({ feedbackId, values }) =>
      feedbackId
        ? feedbackService.updateMine(feedbackId, values)
        : feedbackService.create(values),
    onSuccess: async (_feedback, variables) => {
      toast.success(variables.feedbackId ? 'Feedback updated' : 'Thank you for your feedback!');
      form.reset(defaultValues);
      setEditingId(null);
      await queryClient.invalidateQueries({ queryKey: ['my-feedback'] });
      if (variables.feedbackId) {
        await queryClient.invalidateQueries({
          queryKey: ['my-feedback-detail', variables.feedbackId],
        });
      }
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: feedbackService.deleteMine,
    onSuccess: async (_result, feedbackId) => {
      toast.success('Feedback deleted');
      setSelectedId(null);
      setEditingId(null);
      form.reset(defaultValues);
      await queryClient.invalidateQueries({ queryKey: ['my-feedback'] });
      await queryClient.removeQueries({ queryKey: ['my-feedback-detail', feedbackId] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });

  const onSubmit = async (values) => {
    await submitMutation.mutateAsync({ feedbackId: editingId, values });
  };

  const startEditing = (feedback) => {
    setEditingId(feedback.id);
    form.reset({
      category: feedback.category,
      rating: feedback.rating,
      title: feedback.title,
      message: feedback.message,
      improvementSuggestion: feedback.improvementSuggestion || '',
      contactPermission: feedback.contactPermission,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditing = () => {
    form.reset(defaultValues);
    setEditingId(null);
  };

  const myFeedback = myFeedbackQuery.data?.feedback || [];
  const details = detailQuery.data;

  return (
    <div className="w-full min-w-0 space-y-4">
      <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1877F2]/10 text-[#1877F2]">
            <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-[#1C1E21]">Feedback &amp; Suggestions</h1>
            <p className="mt-1 text-sm leading-relaxed text-[#65676B]">
              Your feedback helps us make CampusFind better. Tell us about your experience, report
              problems, and share ideas that could improve the platform.
            </p>
          </div>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="feedback-category" className="mb-1 block text-sm font-semibold">
                Feedback category
              </label>
              <select
                id="feedback-category"
                {...form.register('category')}
                aria-invalid={Boolean(form.formState.errors.category)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
              >
                {FEEDBACK_CATEGORIES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              {form.formState.errors.category && (
                <p className="mt-1 text-xs text-rose-600" role="alert">
                  {form.formState.errors.category.message}
                </p>
              )}
            </div>

            <fieldset>
              <legend className="mb-1 block text-sm font-semibold">
                Overall experience <span className="font-normal text-[#65676B]">(optional)</span>
              </legend>
              <div className="flex min-h-[42px] items-center gap-1" aria-label="Rate CampusFind">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() =>
                      form.setValue('rating', rating, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    aria-label={`${rating} star${rating === 1 ? '' : 's'}: ${FEEDBACK_RATING_LABELS[rating]}`}
                    aria-pressed={selectedRating === rating}
                    className="flex h-9 w-9 items-center justify-center rounded-md text-amber-400 transition hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]"
                  >
                    <Star
                      className={`h-6 w-6 ${selectedRating >= rating ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
                <span className="ml-1 text-xs text-[#65676B]" aria-live="polite">
                  {selectedRating ? FEEDBACK_RATING_LABELS[selectedRating] : 'Choose a rating'}
                </span>
              </div>
            </fieldset>
          </div>

          <div>
            <label htmlFor="feedback-title" className="mb-1 block text-sm font-semibold">
              Feedback title
            </label>
            <input
              id="feedback-title"
              {...form.register('title')}
              maxLength={160}
              placeholder="Example: Improve the search functionality"
              aria-invalid={Boolean(form.formState.errors.title)}
              className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
            {form.formState.errors.title && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="feedback-message" className="mb-1 block text-sm font-semibold">
              Detailed feedback
            </label>
            <textarea
              id="feedback-message"
              {...form.register('message')}
              rows={5}
              maxLength={5000}
              placeholder="Tell us more about your experience or suggestion."
              aria-invalid={Boolean(form.formState.errors.message)}
              className="w-full resize-y rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
            {form.formState.errors.message && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {form.formState.errors.message.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="feedback-suggestion" className="mb-1 block text-sm font-semibold">
              Improvement suggestions{' '}
              <span className="font-normal text-[#65676B]">(optional)</span>
            </label>
            <textarea
              id="feedback-suggestion"
              {...form.register('improvementSuggestion')}
              rows={3}
              maxLength={3000}
              placeholder="What would you like us to improve or add?"
              className="w-full resize-y rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
            {form.formState.errors.improvementSuggestion && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {form.formState.errors.improvementSuggestion.message}
              </p>
            )}
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-2 text-sm text-[#1C1E21]">
              <input
                type="checkbox"
                {...form.register('contactPermission')}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#1877F2]"
              />
              <span>
                I’m willing to be contacted about this feedback.
                <span className="mt-0.5 block text-xs leading-relaxed text-[#65676B]">
                  Your email is never shown with feedback. Anonymous submissions cannot be contacted.
                </span>
              </span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={form.formState.isSubmitting || submitMutation.isPending}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#1877F2] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#166FE5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitMutation.isPending
                ? 'Submitting...'
                : editingId
                  ? 'Save Changes'
                  : 'Submit Feedback'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEditing}
                className="inline-flex min-h-[42px] items-center gap-1 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-[#65676B] hover:bg-gray-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-[#1C1E21]">My Feedback</h2>
          <p className="text-sm text-[#65676B]">
            Your submissions and any updates from the CampusFind team.
          </p>
        </div>

        {!isAuthenticated ? (
          <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-[#65676B]">
            Sign in to view your feedback history and receive private responses. You can still submit
            feedback anonymously above.
            <Link to="/auth" className="ml-1 font-semibold text-[#1877F2] hover:underline">
              Sign in
            </Link>
          </div>
        ) : myFeedbackQuery.isLoading ? (
          <NotificationSkeleton count={3} />
        ) : myFeedbackQuery.isError ? (
          <div className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">
            <p>We couldn’t load your feedback history.</p>
            <button
              type="button"
              onClick={() => myFeedbackQuery.refetch()}
              className="mt-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        ) : myFeedback.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
            <p className="font-semibold text-[#1C1E21]">You haven’t submitted feedback yet.</p>
            <p className="mt-1 text-sm text-[#65676B]">
              Your signed-in submissions and team responses will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {myFeedback.map((feedback) => (
              <article
                key={feedback.id}
                className={`min-w-0 rounded-xl border bg-white p-4 ${
                  selectedId === feedback.id ? 'border-[#1877F2]/50' : 'border-gray-200'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold text-[#1C1E21]">{feedback.title}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#65676B]">
                      <span>{categoryLabel(feedback.category)}</span>
                      <span>{formatRelativeTime(feedback.createdAt)}</span>
                      {feedback.rating && (
                        <span className="inline-flex items-center gap-1 text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          {feedback.rating}/5
                        </span>
                      )}
                    </div>
                    {feedback.adminResponse && (
                      <p className="mt-2 line-clamp-2 text-sm text-[#65676B]">
                        <span className="font-semibold text-[#1C1E21]">Team response: </span>
                        {feedback.adminResponse}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClassName(feedback.status)}`}
                    >
                      {FEEDBACK_STATUS_LABELS[feedback.status] || feedback.status}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedId((current) => (current === feedback.id ? null : feedback.id))
                      }
                      className="min-h-[34px] rounded-lg border border-gray-200 px-3 text-xs font-semibold text-[#1877F2] hover:bg-blue-50"
                    >
                      {selectedId === feedback.id ? 'Close details' : 'View details'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {selectedId && isAuthenticated && (
          <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
            {detailQuery.isLoading ? (
              <NotificationSkeleton count={1} />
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
            ) : details ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="break-words font-bold text-[#1C1E21]">{details.title}</h3>
                    <p className="mt-1 text-xs text-[#65676B]">
                      {categoryLabel(details.category)} · Submitted{' '}
                      {new Date(details.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClassName(details.status)}`}
                  >
                    {FEEDBACK_STATUS_LABELS[details.status] || details.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#65676B]">
                    Your feedback
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#1C1E21]">
                    {details.message}
                  </p>
                </div>
                {details.rating && (
                  <p className="text-sm text-[#65676B]">
                    Rating: {details.rating}/5 · {FEEDBACK_RATING_LABELS[details.rating]}
                  </p>
                )}
                {details.improvementSuggestion && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#65676B]">
                      Improvement suggestion
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#1C1E21]">
                      {details.improvementSuggestion}
                    </p>
                  </div>
                )}
                {details.adminResponse && (
                  <div className="rounded-lg bg-blue-50 p-3">
                    <p className="text-sm font-semibold text-[#1C1E21]">CampusFind team response</p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#65676B]">
                      {details.adminResponse}
                    </p>
                  </div>
                )}
                {details.status === 'PENDING' && (
                  <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => startEditing(details)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#F0F2F5] px-3 text-xs font-semibold text-[#1C1E21] hover:bg-gray-200"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => {
                        if (window.confirm('Delete this pending feedback?')) {
                          deleteMutation.mutate(details.id);
                        }
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </section>
        )}
      </section>
    </div>
  );
}
