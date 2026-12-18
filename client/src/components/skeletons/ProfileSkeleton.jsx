import Skeleton from 'react-loading-skeleton';

export default function ProfileSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5">
      <div className="flex items-center gap-4">
        <Skeleton circle width={72} height={72} />
        <div className="space-y-2 flex-1">
          <Skeleton width={180} height={20} />
          <Skeleton width={140} height={14} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Skeleton height={44} borderRadius={8} />
        <Skeleton height={44} borderRadius={8} />
        <Skeleton height={44} borderRadius={8} />
        <Skeleton height={44} borderRadius={8} />
      </div>
    </div>
  );
}
