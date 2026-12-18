import { Link } from 'react-router-dom';
import { Calendar, Eye, MapPin, MessageCircle, Tag } from 'lucide-react';
import { STATUS_BADGE_CLASSES, TYPE_BADGE_CLASSES } from '../../constants';
import { formatDate, formatRelativeTime, getInitials } from '../../utils/formatters';

export default function ItemCard({ item }) {
  const primaryImage = item.images?.find((img) => img.isPrimary) || item.images?.[0];
  const reporterName = item.reporter?.fullName || 'Campus Student';

  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition hover:shadow-md">
      {/* Card Header */}
      <div className="p-4 pb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-[#1877F2]/10 text-[#1877F2] font-semibold flex items-center justify-center shrink-0">
            {getInitials(reporterName)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-[#1C1E21] text-sm truncate">{reporterName}</p>
            <p className="text-xs text-[#65676B]">
              {item.campus?.name ? `${item.campus.name} · ` : ''}
              {formatRelativeTime(item.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${
              TYPE_BADGE_CLASSES[item.type] || 'bg-gray-100 text-gray-700'
            }`}
          >
            {item.type}
          </span>
          <span
            className={`px-2 py-0.5 text-xs font-medium rounded-full border ${
              STATUS_BADGE_CLASSES[item.status] || 'bg-gray-100 text-gray-700'
            }`}
          >
            {item.status}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="px-4 pb-3 space-y-2">
        <Link
          to={`/items/${item.id}`}
          className="block text-base sm:text-lg font-bold text-[#1C1E21] hover:text-[#1877F2] transition"
        >
          {item.title}
        </Link>

        <p className="text-sm text-[#1C1E21]/85 line-clamp-2">{item.description}</p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#65676B] pt-1">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#1877F2]" />
            {item.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#1877F2]" />
            {formatDate(item.itemDate)}
          </span>
          {item.category?.name && (
            <span className="inline-flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-[#1877F2]" />
              {item.category.name}
            </span>
          )}
        </div>
      </div>

      {/* Primary Image */}
      {primaryImage && (
        <Link to={`/items/${item.id}`} className="block bg-gray-100">
          <img
            src={primaryImage.imageUrl}
            alt={item.title}
            loading="lazy"
            className="w-full max-h-80 object-cover"
          />
        </Link>
      )}

      {/* Card Footer Actions */}
      <div className="px-4 py-2.5 border-t border-gray-100 flex items-center gap-2">
        <Link
          to={`/items/${item.id}`}
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#F0F2F5] hover:bg-gray-200 text-[#1C1E21] text-sm font-semibold transition"
        >
          <Eye className="w-4 h-4" />
          View Details
        </Link>
        <Link
          to={`/messages?itemId=${item.id}&userId=${item.userId}`}
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] text-sm font-semibold transition"
        >
          <MessageCircle className="w-4 h-4" />
          Message
        </Link>
      </div>
    </article>
  );
}
