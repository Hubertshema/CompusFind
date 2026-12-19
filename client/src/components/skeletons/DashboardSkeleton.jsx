import Skeleton from 'react-loading-skeleton';

export default function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
            <Skeleton width={110} height={14} />
            <Skeleton width={64} height={28} />
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <Skeleton width={180} height={20} className="mb-4" />
        <Skeleton count={5} height={36} className="mb-2" />
      </div>
    </div>
  );
}
