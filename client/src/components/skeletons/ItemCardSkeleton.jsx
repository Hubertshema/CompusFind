import Skeleton from 'react-loading-skeleton';

export default function ItemCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton circle width={40} height={40} />
          <div>
            <Skeleton width={130} height={14} />
            <Skeleton width={90} height={11} />
          </div>
        </div>
        <Skeleton width={64} height={24} borderRadius={999} />
      </div>
      <Skeleton width="70%" height={18} />
      <Skeleton count={2} height={13} />
      <Skeleton height={210} borderRadius={10} />
      <div className="flex gap-2 pt-1">
        <Skeleton height={38} containerClassName="flex-1" borderRadius={8} />
        <Skeleton height={38} containerClassName="flex-1" borderRadius={8} />
      </div>
    </div>
  );
}
