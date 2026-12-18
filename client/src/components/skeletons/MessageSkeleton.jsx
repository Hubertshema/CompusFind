import Skeleton from 'react-loading-skeleton';

export default function MessageSkeleton({ count = 5 }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className={`flex ${idx % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
          <Skeleton width={220} height={42} borderRadius={16} />
        </div>
      ))}
    </div>
  );
}
