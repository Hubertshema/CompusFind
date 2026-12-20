import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';

export default function ItemFilters({
  filters,
  categories = [],
  onChange,
  onReset,
  hideTypeFilter = false,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasActiveFilters = Boolean(
    filters.search ||
      (!hideTypeFilter && filters.type) ||
      filters.categoryId ||
      filters.location ||
      filters.dateFrom ||
      filters.dateTo
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4 space-y-3 w-full min-w-0">
      <div className="flex flex-row gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#65676B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value, page: 1 })}
            placeholder="Search lost or found items..."
            className="w-full min-h-[42px] pl-10 pr-3 py-2 rounded-full bg-[#F0F2F5] text-sm text-[#1C1E21] placeholder-[#65676B] focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          aria-expanded={showAdvanced}
          className={`inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 min-h-[42px] rounded-full text-sm font-medium transition shrink-0 whitespace-nowrap ${
            showAdvanced
              ? 'bg-[#1877F2]/10 text-[#1877F2]'
              : 'bg-[#F0F2F5] hover:bg-gray-200 text-[#1C1E21]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" />
          <span>Filters</span>
        </button>
      </div>

      {!hideTypeFilter && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {[
            { label: 'All Reports', value: '' },
            { label: 'Lost Items', value: 'LOST' },
            { label: 'Found Items', value: 'FOUND' },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => onChange({ type: tab.value, page: 1 })}
              className={`px-3.5 py-2 min-h-[36px] rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition shrink-0 ${
                filters.type === tab.value
                  ? 'bg-[#1877F2] text-white'
                  : 'bg-[#F0F2F5] text-[#65676B] hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-gray-100">
          <div className="min-w-0">
            <label className="block text-xs font-medium text-[#65676B] mb-1">Category</label>
            <select
              value={filters.categoryId}
              onChange={(e) => onChange({ categoryId: e.target.value, page: 1 })}
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label className="block text-xs font-medium text-[#65676B] mb-1">Location</label>
            <input
              type="text"
              value={filters.location}
              onChange={(e) => onChange({ location: e.target.value, page: 1 })}
              placeholder="e.g. Library, Cafeteria"
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
          </div>

          <div className="min-w-0">
            <label className="block text-xs font-medium text-[#65676B] mb-1">From Date</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => onChange({ dateFrom: e.target.value, page: 1 })}
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
          </div>

          <div className="min-w-0">
            <label className="block text-xs font-medium text-[#65676B] mb-1">To Date</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => onChange({ dateTo: e.target.value, page: 1 })}
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
          </div>
        </div>
      )}

      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1877F2] hover:underline py-1"
          >
            <X className="w-3.5 h-3.5" />
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
