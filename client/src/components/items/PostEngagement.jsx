import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { itemService } from '../../services/itemService';
import {
  getPostEngagementSnapshots,
  updatePostEngagementCache,
} from '../../utils/postEngagement';
import { getApiErrorMessage } from '../../utils/formatters';

export default function PostEngagement({ item, viewHref, actions }) {
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading } = useAuth();

  const likeMutation = useMutation({
    mutationFn: ({ isLiked }) =>
      isLiked ? itemService.unlike(item.id) : itemService.like(item.id),
    onMutate: async ({ isLiked }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ['items'] }),
        queryClient.cancelQueries({ queryKey: ['my-items'] }),
        queryClient.cancelQueries({ queryKey: ['admin-items'] }),
        queryClient.cancelQueries({ queryKey: ['item', item.id] }),
      ]);

      const snapshots = getPostEngagementSnapshots(queryClient, item.id);
      updatePostEngagementCache(queryClient, item.id, {
        likeCount: Math.max(0, Number(item.likeCount || 0) + (isLiked ? -1 : 1)),
        isLiked: !isLiked,
      });
      return { snapshots };
    },
    onError: (error, _variables, context) => {
      context?.snapshots.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
      toast.error(getApiErrorMessage(error));
    },
    onSuccess: (data) => {
      updatePostEngagementCache(queryClient, item.id, {
        likeCount: data.likeCount,
        isLiked: data.isLiked,
      });
    },
  });

  const handleLike = () => {
    if (!isAuthenticated) {
      toast.error('Sign in to like this post');
      return;
    }

    if (!likeMutation.isPending) {
      likeMutation.mutate({ isLiked: Boolean(item.isLiked) });
    }
  };

  const isLiked = Boolean(item.isLiked);
  const viewCount = Number(item.viewCount || 0);
  const likeCount = Number(item.likeCount || 0);
  const viewLabel = `${viewCount} ${viewCount === 1 ? 'view' : 'views'}`;
  const likeLabel = `${isLiked ? 'Unlike' : 'Like'} this post (${likeCount} ${
    likeCount === 1 ? 'like' : 'likes'
  })`;

  const viewClasses =
    'flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 min-h-[38px] rounded-lg bg-[#F0F2F5] text-[#1C1E21] text-xs sm:text-sm font-semibold tabular-nums transition';

  return (
    <div className="px-3 sm:px-4 py-2.5 border-t border-gray-100 flex items-center gap-1.5 sm:gap-2">
      {/* Views: icon + count (clickable link on feed cards) */}
      {viewHref ? (
        <Link
          to={viewHref}
          aria-label={`View item details (${viewLabel})`}
          title={`View details · ${viewLabel}`}
          className={`${viewClasses} hover:bg-gray-200`}
        >
          <Eye className="w-4 h-4 text-[#1877F2] shrink-0" aria-hidden="true" />
          <span>{viewCount}</span>
        </Link>
      ) : (
        <span
          aria-label={viewLabel}
          title={viewLabel}
          className={viewClasses}
        >
          <Eye className="w-4 h-4 text-[#1877F2] shrink-0" aria-hidden="true" />
          <span>{viewCount}</span>
        </span>
      )}

      {/* Like: dual-role icon + count + toggle button */}
      <button
        type="button"
        onClick={handleLike}
        disabled={isLoading || likeMutation.isPending}
        aria-pressed={isLiked}
        aria-label={likeLabel}
        title={likeLabel}
        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 min-h-[38px] rounded-lg border text-xs sm:text-sm font-semibold tabular-nums transition disabled:opacity-60 ${
          isLiked
            ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
            : 'border-[#1877F2]/20 bg-[#1877F2]/5 text-[#1877F2] hover:bg-[#1877F2]/10'
        }`}
      >
        <Heart
          className={`w-4 h-4 shrink-0 ${isLiked ? 'fill-current text-rose-500' : ''}`}
          aria-hidden="true"
        />
        <span>{likeCount}</span>
      </button>

      {actions}
    </div>
  );
}
