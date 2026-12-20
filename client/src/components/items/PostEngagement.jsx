import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { itemService } from '../../services/itemService';
import {
  getPostEngagementSnapshots,
  updatePostEngagementCache,
} from '../../utils/postEngagement';
import { getApiErrorMessage } from '../../utils/formatters';

export default function PostEngagement({ item, leadingAction, actions }) {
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
  const hasInlineActions = Boolean(leadingAction || actions);
  const viewCount = Number(item.viewCount || 0);
  const likeCount = Number(item.likeCount || 0);

  return (
    <div
      className="px-2 sm:px-4 py-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-1 sm:gap-3"
    >
      <div
        className={`text-sm text-[#65676B] ${
          hasInlineActions
            ? 'flex items-center gap-x-2 xl:gap-x-4 whitespace-nowrap shrink-0'
            : 'flex flex-wrap items-center gap-x-4 gap-y-2'
        }`}
      >
        <span className="inline-flex items-center gap-1" title={`${viewCount} views`}>
          <Eye className="w-4 h-4 text-[#1877F2]" aria-hidden="true" />
          <span>{viewCount} views</span>
        </span>
        <span className="inline-flex items-center gap-1" title={`${likeCount} likes`}>
          <Heart
            className={`w-4 h-4 ${isLiked ? 'text-rose-500 fill-rose-500' : 'text-rose-500'}`}
            aria-hidden="true"
          />
          <span>{likeCount} likes</span>
        </span>
      </div>

      {leadingAction}
      <button
        type="button"
        onClick={handleLike}
        disabled={isLoading || likeMutation.isPending}
        aria-pressed={isLiked}
        aria-label={isLiked ? 'Unlike this post' : 'Like this post'}
        title={isLiked ? 'Unlike this post' : 'Like this post'}
        className={`inline-flex items-center justify-center gap-1 xl:gap-1.5 px-1.5 xl:px-4 py-2 min-h-[40px] rounded-lg border text-sm font-semibold transition disabled:opacity-60 shrink-0 whitespace-nowrap ${
          isLiked
            ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
            : 'border-[#1877F2]/20 bg-[#1877F2]/5 text-[#1877F2] hover:bg-[#1877F2]/10'
        }`}
      >
        <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
        <span>{isLiked ? 'Liked' : 'Like'}</span>
      </button>
      {actions && (
        <div className="flex flex-wrap items-center gap-1 xl:gap-2 shrink-0 max-w-full">
          {actions}
        </div>
      )}
    </div>
  );
}
