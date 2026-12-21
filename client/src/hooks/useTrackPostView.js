import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { itemService } from '../services/itemService';
import { updatePostEngagementCache } from '../utils/postEngagement';

// Session-scoped set so scrolling past or opening the same post doesn't re-fire view requests
export const recordedPostViewIds = new Set();

/**
 * Records a post view once the card stays at least `threshold` (default 50%)
 * visible in the viewport for `dwellMs` (default 800ms).
 */
export default function useTrackPostView(item, { threshold = 0.5, dwellMs = 800 } = {}) {
  const ref = useRef(null);
  const queryClient = useQueryClient();
  const { user, isLoading: isAuthLoading } = useAuth();

  useEffect(() => {
    const el = ref.current;
    const itemId = item?.id;
    if (!el || !itemId || isAuthLoading) return undefined;
    if (recordedPostViewIds.has(itemId)) return undefined;
    if (user?.id && item.userId === user.id) return undefined;
    if (typeof IntersectionObserver === 'undefined') return undefined;

    let timerId = null;

    const record = () => {
      if (recordedPostViewIds.has(itemId)) return;
      recordedPostViewIds.add(itemId);

      itemService
        .recordView(itemId)
        .then(({ viewCount }) => {
          updatePostEngagementCache(queryClient, itemId, (currentItem) => ({
            viewCount: Math.max(Number(currentItem.viewCount || 0), Number(viewCount || 0)),
          }));
        })
        .catch(() => {
          recordedPostViewIds.delete(itemId);
        });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries[0]?.isIntersecting;
        if (isVisible && !timerId) {
          timerId = window.setTimeout(() => {
            timerId = null;
            observer.disconnect();
            record();
          }, dwellMs);
        } else if (!isVisible && timerId) {
          window.clearTimeout(timerId);
          timerId = null;
        }
      },
      { threshold }
    );

    observer.observe(el);

    return () => {
      if (timerId) window.clearTimeout(timerId);
      observer.disconnect();
    };
  }, [item?.id, item?.userId, user?.id, isAuthLoading, queryClient, threshold, dwellMs]);

  return ref;
}
