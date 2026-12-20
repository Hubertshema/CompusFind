import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { NotificationSkeleton } from '../../components/skeletons';
import { notificationService } from '../../services/notificationService';
import { formatRelativeTime, getApiErrorMessage } from '../../utils/formatters';

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationService.list({ limit: 30 }),
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationService.markAsRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      toast.success('All notifications marked as read');
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#1C1E21]">Notifications</h1>
          <p className="text-xs text-[#65676B]">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            disabled={markAllMutation.isPending}
            onClick={() => markAllMutation.mutate()}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-white border border-gray-200 text-xs font-semibold text-[#1877F2] hover:bg-gray-50 transition shrink-0"
          >
            <CheckCheck className="w-4 h-4 shrink-0" />
            Mark all read
          </button>
        )}
      </div>

      {isLoading ? (
        <NotificationSkeleton count={4} />
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center space-y-2">
          <Bell className="w-10 h-10 text-[#65676B] mx-auto" />
          <p className="font-semibold text-[#1C1E21]">No notifications yet</p>
          <p className="text-sm text-[#65676B]">
            Updates about messages, ownership claims, and item matches will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((notif) => {
            const targetLink =
              notif.referenceType === 'ITEM' && notif.referenceId
                ? `/items/${notif.referenceId}`
                : notif.referenceType === 'CONVERSATION'
                ? '/messages'
                : notif.referenceType === 'FEEDBACK' && notif.referenceId
                  ? `/feedback?feedbackId=${encodeURIComponent(notif.referenceId)}`
                : null;

            return (
              <div
                key={notif.id}
                className={`bg-white rounded-xl border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                  notif.isRead ? 'border-gray-200' : 'border-[#1877F2]/40 bg-blue-50/30'
                }`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <p className="font-semibold text-sm text-[#1C1E21] break-words">
                    {notif.title}
                  </p>
                  <p className="text-sm text-[#65676B] break-words leading-relaxed">
                    {notif.message}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <span className="text-xs text-[#65676B]">
                      {formatRelativeTime(notif.createdAt)}
                    </span>
                    {targetLink && (
                      <Link
                        to={targetLink}
                        className="text-xs font-semibold text-[#1877F2] hover:underline"
                      >
                        View
                      </Link>
                    )}
                  </div>
                </div>

                {!notif.isRead && (
                  <button
                    type="button"
                    onClick={() => markReadMutation.mutate(notif.id)}
                    className="self-start sm:self-center px-3 py-1.5 min-h-[36px] rounded-lg bg-[#F0F2F5] hover:bg-gray-200 text-xs font-semibold text-[#1C1E21] shrink-0 transition"
                  >
                    Mark read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
