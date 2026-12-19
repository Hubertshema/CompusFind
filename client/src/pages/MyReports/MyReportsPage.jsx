import { useQuery } from '@tanstack/react-query';
import { FileText, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import ItemCard from '../../components/items/ItemCard';
import { FeedSkeleton } from '../../components/skeletons';
import { itemService } from '../../services/itemService';

export default function MyReportsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['my-items'],
    queryFn: () => itemService.listMy({ limit: 30 }),
  });

  const items = data?.items || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-bold text-[#1C1E21]">My Reports</h1>
        <Link
          to="/create"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold transition shrink-0"
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          New Report
        </Link>
      </div>

      {isLoading ? (
        <FeedSkeleton count={3} />
      ) : isError ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-sm text-rose-600">
          Could not load your reports.
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center space-y-2">
          <FileText className="w-10 h-10 text-[#65676B] mx-auto" />
          <p className="font-semibold text-[#1C1E21]">You haven&apos;t posted any reports yet</p>
          <p className="text-sm text-[#65676B]">
            Report a lost or found item to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
