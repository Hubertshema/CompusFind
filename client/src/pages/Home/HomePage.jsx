import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, PackageOpen } from 'lucide-react';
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
  page: 1,
  limit: 10,
};

export default function HomePage({ fixedType = '', title = 'Campus Lost & Found Feed' }) {
  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    type: fixedType,
  });

  const debouncedSearch = useDebounce(filters.search, 350);
  const debouncedLocation = useDebounce(filters.location, 350);

  const queryParams = {
    ...filters,
    type: fixedType || filters.type,
    search: debouncedSearch,
    location: debouncedLocation,
  };

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.list,
    staleTime: 10 * 60 * 1000,
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['items', queryParams],
    queryFn: () => itemService.list(queryParams),
    keepPreviousData: true,
  });

  const handleFilterChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    setFilters({ ...INITIAL_FILTERS, type: fixedType });
  };

  const items = data?.items || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-bold text-[#1C1E21]">{title}</h1>
        {!isLoading && (
          <span className="text-xs font-medium text-[#65676B] shrink-0">
            {pagination.total} {pagination.total === 1 ? 'report' : 'reports'}
          </span>
        )}
      </div>

      <ItemFilters
        filters={filters}
        categories={categories}
        onChange={handleFilterChange}
        onReset={handleReset}
        hideTypeFilter={Boolean(fixedType)}
      />

      {isLoading ? (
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

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between gap-2 bg-white rounded-xl border border-gray-200 px-3 sm:px-4 py-3">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => handleFilterChange({ page: pagination.page - 1 })}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[40px] rounded-lg bg-[#F0F2F5] hover:bg-gray-200 disabled:opacity-40 text-xs sm:text-sm font-semibold transition shrink-0"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Previous</span>
                <span className="sm:hidden">Prev</span>
              </button>
              <span className="text-xs sm:text-sm text-[#65676B] font-medium text-center">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => handleFilterChange({ page: pagination.page + 1 })}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[40px] rounded-lg bg-[#F0F2F5] hover:bg-gray-200 disabled:opacity-40 text-xs sm:text-sm font-semibold transition shrink-0"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
