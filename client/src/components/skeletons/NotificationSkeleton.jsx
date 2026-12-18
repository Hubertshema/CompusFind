import Skeleton from 'react-loading-skeleton';

export default function NotificationSkeleton({ count = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-3">
          <Skeleton circle width={36} height={36} />
          <div className="flex-1 space-y-1.5">
            <Skeleton width="55%" height={14} />
            <Skeleton width="85%" height={12} />
            <Skeleton width={80} height={10} />
          </div>
        </div>
      ))}
    </div>
  );
}
