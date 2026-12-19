import { useState, useRef, useEffect } from 'react';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { PackageOpen } from 'lucide-react';
import { itemService } from '../../services/itemService';
import { categoryService } from '../../services/categoryService';
import { useDebounce } from '../../hooks/useDebounce';
import ItemCard from '../../components/items/ItemCard';
import ItemFilters from '../../components/items/ItemFilters';
import { FeedSkeleton } from '../../components/skeletons';

const INITIAL_FILTERS = {
  search: '',
  type: '',
  categoryId: '',
  location: '',
  dateFrom: '',
  dateTo: '',
};

export default function HomePage({ fixedType = '', title = 'Campus Lost & Found Feed' }) {
  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    type: fixedType,
  });

  const debouncedSearch = useDebounce(filters.search, 350);
  const debouncedLocation = useDebounce(filters.location, 350);

  const queryParams = {
    type: fixedType || filters.type,
    categoryId: filters.categoryId,
    location: filters.location,
    search: debouncedSearch,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
  };

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.list,
    staleTime: 10 * 60 * 1000,
  });

  const {
    data,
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
  });

  const handleFilterChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    setFilters({ ...INITIAL_FILTERS, type: fixedType });
  };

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-bold text-[#1C1E21]">{title}</h1>
        <span className="text-xs font-medium text-[#65676B] shrink-0">
          {total} {total === 1 ? 'report' : 'reports'}
        </span>
      </div>

      <ItemFilters
        filters={filters}
        categories={categories}
        onChange={handleFilterChange}
        onReset={handleReset}
        hideTypeFilter={Boolean(fixedType)}
      />

      {isInitialLoading ? (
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
            )}
          </div>
        </>
      )}
    </div>
  );
}
