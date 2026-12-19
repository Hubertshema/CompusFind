<<<<<<< HEAD
import { useState, useRef, useEffect } from 'react';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { PackageOpen } from 'lucide-react';
=======
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUp, Loader2, PackageOpen } from 'lucide-react';
>>>>>>> eb9f324cf29d8637233b48ac0898dd670d355871
import { itemService } from '../../services/itemService';
import { categoryService } from '../../services/categoryService';
import { connectSocket } from '../../services/socketService';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import ItemCard from '../../components/items/ItemCard';
import ItemFilters from '../../components/items/ItemFilters';
import { FeedSkeleton, ItemCardSkeleton } from '../../components/skeletons';

const INITIAL_FILTERS = {
  search: '',
  type: '',
  categoryId: '',
  location: '',
  dateFrom: '',
  dateTo: '',
<<<<<<< HEAD
=======
  limit: 10,
>>>>>>> eb9f324cf29d8637233b48ac0898dd670d355871
};

const TOP_SCROLL_THRESHOLD = 120;

function matchesFeedFilters(item, filters) {
  if (!item) return false;
  if (filters.type && item.type !== filters.type) return false;
  if (filters.categoryId && item.categoryId !== filters.categoryId) return false;
  if (filters.campusId && item.campusId !== filters.campusId) return false;
  if (filters.search) {
    const q = filters.search.toLowerCase();
    const inTitle = (item.title || '').toLowerCase().includes(q);
    const inDesc = (item.description || '').toLowerCase().includes(q);
    if (!inTitle && !inDesc) return false;
  }
  if (filters.location) {
    const loc = filters.location.toLowerCase();
    if (!(item.location || '').toLowerCase().includes(loc)) return false;
  }
  if (filters.dateFrom && item.itemDate && item.itemDate < filters.dateFrom) return false;
  if (filters.dateTo && item.itemDate && item.itemDate > filters.dateTo) return false;
  return true;
}

function dedupeItems(items = []) {
  const seen = new Set();
  return items.filter((item) => {
    if (!item?.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function prependItemsToInfiniteData(oldData, newItems) {
  if (!oldData?.pages?.length || !newItems?.length) return oldData;

  const existingIds = new Set();
  for (const page of oldData.pages) {
    for (const item of page.items || []) {
      if (item?.id) existingIds.add(item.id);
    }
  }

  const uniqueNew = newItems.filter((item) => item?.id && !existingIds.has(item.id));
  if (uniqueNew.length === 0) return oldData;

  const [firstPage, ...restPages] = oldData.pages;
  const updatedFirstPage = {
    ...firstPage,
    items: [...uniqueNew, ...(firstPage.items || [])],
    pagination: firstPage.pagination
      ? {
          ...firstPage.pagination,
          total: (firstPage.pagination.total || 0) + uniqueNew.length,
        }
      : firstPage.pagination,
  };

  return {
    ...oldData,
    pages: [updatedFirstPage, ...restPages],
  };
}

export default function HomePage({ fixedType = '', title = 'Campus Lost & Found Feed' }) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    type: fixedType,
  });
  const [pendingNewItems, setPendingNewItems] = useState([]);

  const sentinelRef = useRef(null);
  const scrollRestoreRef = useRef(null);

  const debouncedSearch = useDebounce(filters.search, 350);
  const debouncedLocation = useDebounce(filters.location, 350);

<<<<<<< HEAD
  const queryParams = {
    type: fixedType || filters.type,
    categoryId: filters.categoryId,
    location: filters.location,
    search: debouncedSearch,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
  };
=======
  const queryParams = useMemo(
    () => ({
      ...filters,
      type: fixedType || filters.type,
      search: debouncedSearch,
      location: debouncedLocation,
    }),
    [filters, fixedType, debouncedSearch, debouncedLocation]
  );

  const feedQueryKey = useMemo(() => ['items', 'infinite', queryParams], [queryParams]);

  // Refs for latest values inside socket callbacks without re-subscribing
  const queryParamsRef = useRef(queryParams);
  queryParamsRef.current = queryParams;

  const feedQueryKeyRef = useRef(feedQueryKey);
  feedQueryKeyRef.current = feedQueryKey;
>>>>>>> eb9f324cf29d8637233b48ac0898dd670d355871

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.list,
    staleTime: 10 * 60 * 1000,
  });

  const {
    data,
<<<<<<< HEAD
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isError,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['items', queryParams],
    queryFn: ({ pageParam = 1 }) =>
      itemService.list({ ...queryParams, page: pageParam }),
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage?.pagination || {};
      return page < totalPages ? page + 1 : undefined;
    },
    initialPageParam: 1,
=======
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: feedQueryKey,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => itemService.list({ ...queryParams, page: pageParam }),
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.pagination;
      if (!pagination) return undefined;
      return pagination.page < pagination.totalPages ? pagination.page + 1 : undefined;
    },
>>>>>>> eb9f324cf29d8637233b48ac0898dd670d355871
  });

  const items = useMemo(
    () => dedupeItems((data?.pages || []).flatMap((page) => page.items || [])),
    [data]
  );

  const totalReports = data?.pages?.[0]?.pagination?.total ?? items.length;

  const currentItemsRef = useRef(items);
  currentItemsRef.current = items;

  // Preserve visual scroll position after prepending new items while user is scrolled down
  useLayoutEffect(() => {
    const restore = scrollRestoreRef.current;
    if (!restore) return;
    scrollRestoreRef.current = null;

    const newScrollHeight = document.documentElement.scrollHeight;
    const heightDiff = newScrollHeight - restore.scrollHeight;
    if (heightDiff > 0) {
      window.scrollTo({
        top: restore.scrollY + heightDiff,
        behavior: 'instant',
      });
    }
  }, [items.length]);

  // Clear queued new items whenever filters change
  useEffect(() => {
    setPendingNewItems([]);
  }, [
    fixedType,
    filters.type,
    filters.categoryId,
    debouncedSearch,
    debouncedLocation,
    filters.dateFrom,
    filters.dateTo,
  ]);

  // Infinite scroll observer
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage || isFetchingNextPage) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage();
        }
      },
      { rootMargin: '250px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Real-time Socket.IO feed listeners
  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const socket = connectSocket();
    if (!socket) return undefined;

    const handleItemCreated = ({ item }) => {
      if (!item?.id) return;
      if (!matchesFeedFilters(item, queryParamsRef.current)) return;

      // Deduplicate against items already visible in the feed
      if (currentItemsRef.current.some((existing) => existing.id === item.id)) {
        return;
      }

      const isAtTop = window.scrollY < TOP_SCROLL_THRESHOLD;

      if (isAtTop) {
        // User is at the top of the feed: prepend seamlessly without jumping or reloading
        queryClient.setQueryData(feedQueryKeyRef.current, (oldData) =>
          prependItemsToInfiniteData(oldData, [item])
        );
      } else {
        // User is scrolling older posts: queue and display floating notification pill
        setPendingNewItems((prev) =>
          prev.some((queued) => queued.id === item.id) ? prev : [item, ...prev]
        );
      }
    };

    const handleItemUpdated = ({ item }) => {
      if (!item?.id) return;

      setPendingNewItems((prev) =>
        prev.map((queued) => (queued.id === item.id ? item : queued))
      );

      queryClient.setQueriesData({ queryKey: ['items', 'infinite'] }, (oldData) => {
        if (!oldData?.pages) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            items: (page.items || []).map((existing) =>
              existing.id === item.id ? item : existing
            ),
          })),
        };
      });

      queryClient.setQueryData(['item', item.id], item);
    };

    const handleItemStatusChanged = ({ itemId, status, item }) => {
      if (!itemId) return;

      setPendingNewItems((prev) =>
        prev.map((queued) =>
          queued.id === itemId ? item || { ...queued, status } : queued
        )
      );

      queryClient.setQueriesData({ queryKey: ['items', 'infinite'] }, (oldData) => {
        if (!oldData?.pages) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            items: (page.items || []).map((existing) =>
              existing.id === itemId ? item || { ...existing, status } : existing
            ),
          })),
        };
      });

      queryClient.setQueryData(['item', itemId], (oldItem) =>
        item || (oldItem ? { ...oldItem, status } : oldItem)
      );
    };

    const handleItemDeleted = ({ itemId }) => {
      if (!itemId) return;

      setPendingNewItems((prev) => prev.filter((queued) => queued.id !== itemId));

      queryClient.setQueriesData({ queryKey: ['items', 'infinite'] }, (oldData) => {
        if (!oldData?.pages) return oldData;
        let removedCount = 0;
        const nextPages = oldData.pages.map((page, idx) => {
          const nextItems = (page.items || []).filter((existing) => existing.id !== itemId);
          removedCount += (page.items || []).length - nextItems.length;
          return {
            ...page,
            items: nextItems,
            pagination:
              idx === 0 && page.pagination && removedCount > 0
                ? {
                    ...page.pagination,
                    total: Math.max(0, (page.pagination.total || 0) - 1),
                  }
                : page.pagination,
          };
        });
        return removedCount > 0 ? { ...oldData, pages: nextPages } : oldData;
      });

      queryClient.removeQueries({ queryKey: ['item', itemId], exact: true });
    };

    socket.on('item:created', handleItemCreated);
    socket.on('item:updated', handleItemUpdated);
    socket.on('item:statusChanged', handleItemStatusChanged);
    socket.on('item:deleted', handleItemDeleted);

    return () => {
      socket.off('item:created', handleItemCreated);
      socket.off('item:updated', handleItemUpdated);
      socket.off('item:statusChanged', handleItemStatusChanged);
      socket.off('item:deleted', handleItemDeleted);
    };
  }, [isAuthenticated, queryClient]);

  const handleLoadNewPosts = useCallback(() => {
    if (pendingNewItems.length === 0) return;

    // Snapshot scroll metrics right before inserting new posts at the top
    scrollRestoreRef.current = {
      scrollHeight: document.documentElement.scrollHeight,
      scrollY: window.scrollY,
    };

    const toInsert = [...pendingNewItems];
    setPendingNewItems([]);

    queryClient.setQueryData(feedQueryKey, (oldData) =>
      prependItemsToInfiniteData(oldData, toInsert)
    );
  }, [pendingNewItems, queryClient, feedQueryKey]);

  const handleFilterChange = (patch) => {
    const { page: _ignored, ...rest } = patch;
    setFilters((prev) => ({ ...prev, ...rest }));
  };

  const handleReset = () => {
    setFilters({ ...INITIAL_FILTERS, type: fixedType });
    setPendingNewItems([]);
  };

<<<<<<< HEAD
  const pages = data?.pages || [];
  const items = pages.flatMap((page) => page?.items || []);
  const total = pages[0]?.pagination?.total || 0;
  const isInitialLoading = !data && isFetching;
  const sentinelRef = useRef(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);
=======
  const newCount = pendingNewItems.length;
>>>>>>> eb9f324cf29d8637233b48ac0898dd670d355871

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-bold text-[#1C1E21]">{title}</h1>
<<<<<<< HEAD
        <span className="text-xs font-medium text-[#65676B] shrink-0">
          {total} {total === 1 ? 'report' : 'reports'}
        </span>
=======
        {!isLoading && (
          <span className="text-xs font-medium text-[#65676B] shrink-0">
            {totalReports} {totalReports === 1 ? 'report' : 'reports'}
          </span>
        )}
>>>>>>> eb9f324cf29d8637233b48ac0898dd670d355871
      </div>

      <ItemFilters
        filters={filters}
        categories={categories}
        onChange={handleFilterChange}
        onReset={handleReset}
        hideTypeFilter={Boolean(fixedType)}
      />

<<<<<<< HEAD
      {isInitialLoading ? (
=======
      {/* Floating New Posts Notification */}
      {newCount > 0 && (
        <div className="sticky top-[4.25rem] sm:top-[4.75rem] z-30 flex justify-center pointer-events-none">
          <button
            type="button"
            onClick={handleLoadNewPosts}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold shadow-md transition cursor-pointer"
          >
            <ArrowUp className="w-4 h-4 shrink-0" />
            <span>
              {newCount} new {newCount === 1 ? 'post' : 'posts'} available
            </span>
          </button>
        </div>
      )}

      {isLoading ? (
>>>>>>> eb9f324cf29d8637233b48ac0898dd670d355871
        <FeedSkeleton count={3} />
      ) : isError ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center space-y-3">
          <p className="text-sm text-rose-600 font-medium">
            Could not load item reports right now.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded-lg bg-[#1877F2] text-white text-sm font-semibold"
          >
            Try Again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center space-y-2">
          <PackageOpen className="w-10 h-10 text-[#65676B] mx-auto" />
          <p className="font-semibold text-[#1C1E21]">No matching items found</p>
          <p className="text-sm text-[#65676B]">
            Try adjusting your search keywords or clearing your active filters.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>

<<<<<<< HEAD
          <div
            ref={sentinelRef}
            className="pb-24"
            aria-label="Load more sentinel"
          >
            {isFetchingNextPage && (
              <div className="flex justify-center py-4">
                <FeedSkeleton count={1} />
              </div>
            )}
            {!hasNextPage && (
              <p className="text-center text-xs text-[#65676B] py-3">
                No more items
              </p>
=======
          {/* Infinite Scroll Sentinel */}
          <div ref={sentinelRef} className="pt-1">
            {isFetchingNextPage ? (
              <div className="space-y-3">
                <ItemCardSkeleton />
                <div className="flex items-center justify-center gap-2 text-xs text-[#65676B] py-1">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
                  <span>Loading more reports...</span>
                </div>
              </div>
            ) : hasNextPage ? (
              <div className="flex justify-center py-2">
                <button
                  type="button"
                  onClick={() => fetchNextPage()}
                  className="px-5 py-2.5 min-h-[40px] rounded-full bg-white border border-gray-200 hover:border-[#1877F2] text-sm font-semibold text-[#1C1E21] transition"
                >
                  Load more reports
                </button>
              </div>
            ) : (
              items.length > 0 && (
                <p className="text-center text-xs text-[#65676B] py-3">
                  You&apos;ve reached the end of the feed.
                </p>
              )
>>>>>>> eb9f324cf29d8637233b48ac0898dd670d355871
            )}
          </div>
        </>
      )}
    </div>
  );
}
