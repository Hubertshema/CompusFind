import { Link } from 'react-router-dom';
import { Calendar, Eye, MapPin, MessageCircle, ShieldAlert, Tag } from 'lucide-react';
import { STATUS_BADGE_CLASSES, TYPE_BADGE_CLASSES } from '../../constants';
import PostEngagement from './PostEngagement';
import {
  formatDate,
  formatRelativeTime,
  getInitials,
  getOptimizedImageUrl,
} from '../../utils/formatters';

export default function ItemCard({ item }) {
  const primaryImage = item.images?.find((img) => img.isPrimary) || item.images?.[0];
  const reporterName = item.reporter?.fullName || 'Campus Student';

  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition hover:shadow-md w-full min-w-0">
      {/* Card Header */}
      <div className="p-3 sm:p-4 pb-2.5 flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1877F2]/10 text-[#1877F2] font-semibold text-xs sm:text-sm flex items-center justify-center shrink-0">
            {getInitials(reporterName)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-[#1C1E21] text-sm truncate">{reporterName}</p>
            <p className="text-xs text-[#65676B] truncate">
              {item.campus?.name ? `${item.campus.name} · ` : ''}
              {formatRelativeTime(item.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
          <span
            className={`px-2.5 py-0.5 text-[11px] sm:text-xs font-bold rounded-full border ${
              TYPE_BADGE_CLASSES[item.type] || 'bg-gray-100 text-gray-700'
            }`}
          >
            {item.type}
          </span>
          <span
            className={`px-2 py-0.5 text-[11px] sm:text-xs font-medium rounded-full border ${
              STATUS_BADGE_CLASSES[item.status] || 'bg-gray-100 text-gray-700'
            }`}
          >
            {item.status}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="px-3 sm:px-4 pb-3 space-y-2">
        <Link
          to={`/items/${item.id}`}
          className="block text-base sm:text-lg font-bold text-[#1C1E21] hover:text-[#1877F2] transition break-words leading-snug"
        >
          {item.title}
        </Link>

        <p className="text-sm text-[#1C1E21]/85 line-clamp-3 break-words leading-relaxed">
          {item.description}
        </p>

        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-[#65676B] pt-1">
          <span className="inline-flex items-center gap-1 min-w-0 max-w-full">
            <MapPin className="w-3.5 h-3.5 text-[#1877F2] shrink-0" />
            <span className="truncate">{item.location}</span>
          </span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#1877F2] shrink-0" />
            {formatDate(item.itemDate)}
          </span>
          {item.category?.name && (
            <span className="inline-flex items-center gap-1 min-w-0 max-w-full">
              <Tag className="w-3.5 h-3.5 text-[#1877F2] shrink-0" />
              <span className="truncate">{item.category.name}</span>
            </span>
          )}
        </div>
      </div>

      {/* Primary Image */}
      {primaryImage && (
        <Link to={`/items/${item.id}`} className="block bg-gray-100 overflow-hidden">
          <div className="aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden">
            <img
              src={getOptimizedImageUrl(primaryImage.imageUrl)}
              alt={item.title}
              loading="lazy"
              decoding="async"
              width="1280"
              height="800"
              className="w-full h-full object-cover"
            />
          </div>
        </Link>
      )}

      <PostEngagement
        item={item}
        leadingAction={
          <Link
            to={`/items/${item.id}`}
            aria-label="View item details"
            title="View item details"
            className="inline-flex items-center justify-center gap-1 xl:gap-1.5 px-1.5 xl:px-3 py-2 min-h-[40px] rounded-lg bg-[#F0F2F5] hover:bg-gray-200 text-[#1C1E21] text-xs sm:text-sm font-semibold transition whitespace-nowrap shrink-0"
          >
            <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>View</span>
          </Link>
        }
        actions={
          <>
            <Link
              to={`/messages?itemId=${item.id}&userId=${item.userId}`}
              aria-label="Comment on item"
              title="Comment on item"
              className="inline-flex items-center justify-center gap-1 xl:gap-1.5 px-1.5 xl:px-3 py-2 min-h-[40px] rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] text-xs sm:text-sm font-semibold transition whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Comment</span>
            </Link>
            {['OPEN', 'CLAIMED'].includes(item.status) && (
              <Link
                to={`/items/${item.id}`}
                aria-label="Open item to submit an ownership claim"
                title="Submit ownership claim"
                className="inline-flex items-center justify-center gap-1 xl:gap-1.5 px-1.5 xl:px-3 py-2 min-h-[40px] rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs sm:text-sm font-semibold transition whitespace-nowrap"
              >
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Claim</span>
              </Link>
            )}
          </>
        }
      />
    </article>
  );
}
