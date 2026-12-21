import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit,
  MapPin,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  Tag,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ItemCardSkeleton } from '../../components/skeletons';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import SEOHead from '../../components/SEOHead';
import { ITEM_STATUSES, STATUS_BADGE_CLASSES, TYPE_BADGE_CLASSES } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { claimService } from '../../services/claimService';
import { itemService } from '../../services/itemService';
import { connectSocket } from '../../services/socketService';
import PostEngagement from '../../components/items/PostEngagement';
import { recordedPostViewIds } from '../../hooks/useTrackPostView';
import { updatePostEngagementCache } from '../../utils/postEngagement';
import {
  formatDate,
  formatRelativeTime,
  getApiErrorMessage,
  getInitials,
  getOptimizedImageUrl,
} from '../../utils/formatters';

export default function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isAdmin, isLoading: isAuthLoading } = useAuth();

  const [showClaimForm, setShowClaimForm] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [claimDesc, setClaimDesc] = useState('');
  const [verificationDetails, setVerificationDetails] = useState('');

  const { data: item, isLoading, isError } = useQuery({
    queryKey: ['item', id],
    queryFn: () => itemService.getById(id),
  });

  useEffect(() => {
    if (!item || isAuthLoading || recordedPostViewIds.has(id)) return;
    recordedPostViewIds.add(id);

    if (item.userId === user?.id) return;

    itemService
      .recordView(id)
      .then(({ viewCount }) => {
        updatePostEngagementCache(queryClient, id, (currentItem) => ({
          viewCount: Math.max(Number(currentItem.viewCount || 0), Number(viewCount || 0)),
        }));
      })
      .catch((error) => {
        recordedPostViewIds.delete(id);
        toast.error(getApiErrorMessage(error));
      });
  }, [id, item?.id, item?.userId, isAuthLoading, queryClient, user?.id]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const socket = connectSocket();
    if (!socket) return undefined;

    const joinPost = () => socket.emit('post:join', id);
    const handleLikesUpdated = ({ postId, likeCount }) => {
      if (postId !== id) return;
      updatePostEngagementCache(queryClient, id, { likeCount: Number(likeCount) });
      queryClient.invalidateQueries({ queryKey: ['item', id] });
    };
    const handleViewsUpdated = ({ postId, viewCount }) => {
      if (postId !== id) return;
      updatePostEngagementCache(queryClient, id, (currentItem) => ({
        viewCount: Math.max(Number(currentItem.viewCount || 0), Number(viewCount || 0)),
      }));
      queryClient.invalidateQueries({ queryKey: ['item', id] });
    };

    socket.on('connect', joinPost);
    socket.on('post:likesUpdated', handleLikesUpdated);
    socket.on('post:viewsUpdated', handleViewsUpdated);
    joinPost();

    return () => {
      socket.off('connect', joinPost);
      socket.off('post:likesUpdated', handleLikesUpdated);
      socket.off('post:viewsUpdated', handleViewsUpdated);
      socket.emit('post:leave', id);
    };
  }, [id, isAuthenticated, queryClient]);

  const canManage = Boolean(user && item && (user.id === item.userId || isAdmin));

  const { data: claims = [] } = useQuery({
    queryKey: ['item-claims', id],
    queryFn: () => claimService.listForItem(id),
    enabled: canManage,
  });

  const { data: matches = [] } = useQuery({
    queryKey: ['item-matches', id],
    queryFn: () => itemService.getMatches(id),
    enabled: Boolean(item),
  });

  const statusMutation = useMutation({
    mutationFn: (status) => itemService.updateStatus(id, status),
    onSuccess: () => {
      toast.success('Item status updated');
      queryClient.invalidateQueries({ queryKey: ['item', id] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => itemService.remove(id),
    onSuccess: () => {
      toast.success('Item report deleted');
      queryClient.invalidateQueries({ queryKey: ['items'] });
      navigate('/');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const submitClaimMutation = useMutation({
    mutationFn: (payload) => claimService.submit(payload),
    onSuccess: () => {
      toast.success('Ownership claim submitted for review');
      setShowClaimForm(false);
      setClaimDesc('');
      setVerificationDetails('');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const reviewClaimMutation = useMutation({
    mutationFn: ({ claimId, status }) => claimService.review(claimId, { status }),
    onSuccess: (_data, variables) => {
      toast.success(`Claim ${variables.status.toLowerCase()}`);
      queryClient.invalidateQueries({ queryKey: ['item-claims', id] });
      queryClient.invalidateQueries({ queryKey: ['item', id] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  if (isLoading) return <ItemCardSkeleton />;

  if (isError || !item) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center space-y-3">
        <SEOHead title="Item Report Not Found" description="This CampusFind item report could not be found." noindex />
        <p className="font-semibold text-[#1C1E21]">Item report not found</p>
        <Link to="/" className="inline-block text-sm font-semibold text-[#1877F2] hover:underline">
          Back to feed
        </Link>
      </div>
    );
  }

  const reporterName = item.reporter?.fullName || 'Campus Student';
  const itemDescription = `${
    item.type === 'LOST' ? 'Help find' : 'Help return'
  } ${item.title} at ${item.location}. ${item.description} Contact the reporter on CampusFind to arrange a safe return.`;
  const itemSchema = {
    '@type': 'Thing',
    name: item.title,
    description: item.description,
    dateCreated: item.createdAt,
    image: item.images?.map((image) => image.imageUrl),
    category: item.category?.name,
    ...(item.campus?.name ? { locationCreated: item.campus.name } : {}),
  };

  const handleClaimSubmit = (e) => {
    e.preventDefault();
    submitClaimMutation.mutate({
      itemId: item.id,
      description: claimDesc.trim(),
      verificationDetails: verificationDetails.trim(),
    });
  };

  return (
    <div className="space-y-4">
      <SEOHead
        title={`${item.title} | ${item.type === 'LOST' ? 'Lost' : 'Found'} Item`}
        description={itemDescription}
        image={getOptimizedImageUrl(item.images?.[0]?.imageUrl)}
        imageAlt={`${item.type === 'LOST' ? 'Lost' : 'Found'} ${item.title}`}
        type="article"
        noindex={item.status !== 'OPEN'}
        structuredData={[itemSchema]}
      />
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#65676B] hover:text-[#1C1E21]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to feed
      </Link>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden w-full min-w-0">
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#1877F2]/10 text-[#1877F2] font-bold flex items-center justify-center shrink-0">
                {getInitials(reporterName)}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[#1C1E21] text-sm sm:text-base truncate">
                  {reporterName}
                </p>
                <p className="text-xs text-[#65676B] truncate">
                  {item.campus?.name ? `${item.campus.name} · ` : ''}
                  Posted {formatRelativeTime(item.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
              <span
                className={`px-2.5 sm:px-3 py-1 text-xs font-bold rounded-full border ${
                  TYPE_BADGE_CLASSES[item.type] || ''
                }`}
              >
                {item.type}
              </span>
              <span
                className={`px-2.5 sm:px-3 py-1 text-xs font-semibold rounded-full border ${
                  STATUS_BADGE_CLASSES[item.status] || ''
                }`}
              >
                {item.status}
              </span>
            </div>
          </div>

          <h1 className="text-lg sm:text-2xl font-bold text-[#1C1E21] break-words leading-snug">
            {item.title}
          </h1>

          <p className="text-sm sm:text-base text-[#1C1E21]/90 whitespace-pre-line break-words leading-relaxed">
            {item.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-sm text-[#65676B]">
            <div className="flex items-center gap-2 bg-[#F0F2F5] rounded-lg px-3 py-2 min-w-0">
              <MapPin className="w-4 h-4 text-[#1877F2] shrink-0" />
              <span className="truncate">{item.location}</span>
            </div>
            <div className="flex items-center gap-2 bg-[#F0F2F5] rounded-lg px-3 py-2 min-w-0">
              <Calendar className="w-4 h-4 text-[#1877F2] shrink-0" />
              <span className="truncate">{formatDate(item.itemDate)}</span>
            </div>
            <div className="flex items-center gap-2 bg-[#F0F2F5] rounded-lg px-3 py-2 min-w-0">
              <Tag className="w-4 h-4 text-[#1877F2] shrink-0" />
              <span className="truncate">{item.category?.name || 'Uncategorized'}</span>
            </div>
          </div>
        </div>

        {item.images?.length > 0 && (
          <div
            className={`grid gap-2 px-4 sm:px-5 pb-4 sm:pb-5 ${
              item.images.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {item.images.map((img, index) => (
              <div key={img.id} className="overflow-hidden rounded-xl bg-gray-100 aspect-[16/10] sm:aspect-[4/3]">
                <img
                  src={getOptimizedImageUrl(img.imageUrl)}
                  alt={item.title}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  decoding="async"
                  width="1280"
                  height="800"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        <PostEngagement
          item={item}
          actions={
            !canManage && (
              <>
                <Link
                  to={`/messages?itemId=${item.id}&userId=${item.userId}`}
                  aria-label="Message reporter"
                  title="Message reporter"
                  className="flex-1 inline-flex items-center justify-center px-2.5 py-2 min-h-[38px] rounded-lg bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] transition"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
                {isAuthenticated && ['OPEN', 'CLAIMED'].includes(item.status) && (
                  <button
                    type="button"
                    onClick={() => setShowClaimForm((prev) => !prev)}
                    aria-label="Submit ownership claim"
                    title="Submit ownership claim"
                    className="flex-1 inline-flex items-center justify-center px-2.5 py-2 min-h-[38px] rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition"
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </>
            )
          }
        />

        {/* Owner Actions */}
        {canManage && (
          <div className="px-4 sm:px-5 py-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full justify-between">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-[#65676B] shrink-0">Status:</label>
                <select
                  value={item.status}
                  disabled={statusMutation.isPending}
                  onChange={(e) => statusMutation.mutate(e.target.value)}
                  className="flex-1 sm:flex-none min-h-[40px] px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium bg-white"
                >
                  {ITEM_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <Link
                  to={`/items/${item.id}/edit`}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#F0F2F5] hover:bg-gray-200 text-sm font-semibold text-[#1C1E21]"
                >
                  <Edit className="w-4 h-4 shrink-0" />
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => setConfirmDeleteOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-rose-50 hover:bg-rose-100 text-sm font-semibold text-rose-600"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Ownership Claim Submission Form */}
      {showClaimForm && !canManage && (
        <form
          onSubmit={handleClaimSubmit}
          className="bg-white rounded-xl shadow-sm border border-amber-200 p-5 space-y-3"
        >
          <h2 className="font-bold text-base text-[#1C1E21]">Submit Ownership Claim</h2>
          <p className="text-xs text-[#65676B]">
            Your private verification details are only visible to the item reporter and campus
            administrators.
          </p>

          <div>
            <label className="block text-sm font-semibold mb-1">Why do you believe this is yours?</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={claimDesc}
              onChange={(e) => setClaimDesc(e.target.value)}
              placeholder="Explain where and when you lost it..."
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              Private Verification Details (serial number, lock screen, contents, etc.)
            </label>
            <textarea
              required
              minLength={5}
              rows={2}
              value={verificationDetails}
              onChange={(e) => setVerificationDetails(e.target.value)}
              placeholder="Details only the true owner would know..."
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitClaimMutation.isPending}
            className="px-5 py-2.5 rounded-lg bg-[#1877F2] text-white text-sm font-semibold disabled:opacity-60"
          >
            {submitClaimMutation.isPending ? 'Submitting...' : 'Submit Claim for Review'}
          </button>
        </form>
      )}

      {/* Claims Review (Owner / Admin Only) */}
      {canManage && claims.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-3">
          <h2 className="font-bold text-base text-[#1C1E21]">
            Ownership Claims ({claims.length})
          </h2>
          <div className="space-y-3">
            {claims.map((claim) => (
              <div key={claim.id} className="border border-gray-200 rounded-xl p-3.5 sm:p-4 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-sm text-[#1C1E21] break-words min-w-0">
                    {claim.claimant?.fullName || 'Student'}{' '}
                    <span className="font-normal text-[#65676B] break-all">
                      ({claim.claimant?.email})
                    </span>
                  </p>
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#F0F2F5] shrink-0">
                    {claim.status}
                  </span>
                </div>
                <p className="text-sm text-[#1C1E21] break-words">{claim.description}</p>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs text-amber-900 break-words">
                  <strong>Private Verification:</strong> {claim.verificationDetails}
                </div>
                {claim.status === 'PENDING' && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      disabled={reviewClaimMutation.isPending}
                      onClick={() =>
                        reviewClaimMutation.mutate({ claimId: claim.id, status: 'APPROVED' })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={reviewClaimMutation.isPending}
                      onClick={() =>
                        reviewClaimMutation.mutate({ claimId: claim.id, status: 'REJECTED' })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Possible Matches */}
      {matches.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#1877F2]" />
            <h2 className="font-bold text-base text-[#1C1E21]">Possible Matches</h2>
          </div>
          <p className="text-xs text-[#65676B]">
            These are automated suggestions based on title, category, location, and date. They are
            not proof of ownership.
          </p>
          <div className="space-y-2">
            {matches.map(({ item: matchItem }) => (
              <Link
                key={matchItem.id}
                to={`/items/${matchItem.id}`}
                className="block p-3 rounded-xl border border-gray-200 hover:border-[#1877F2] transition min-w-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-sm text-[#1C1E21] break-words min-w-0">
                    {matchItem.title}
                  </p>
                  <span className="text-xs font-bold text-[#1877F2] shrink-0">{matchItem.type}</span>
                </div>
                <p className="text-xs text-[#65676B] truncate">
                  {matchItem.location} · {formatDate(matchItem.itemDate)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete item report?"
        message="This will permanently remove the report and its photos. This action cannot be undone."
        confirmLabel="Delete Report"
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
