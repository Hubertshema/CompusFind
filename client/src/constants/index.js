export const ITEM_TYPES = {
  LOST: 'LOST',
  FOUND: 'FOUND',
};

export const ITEM_STATUSES = ['OPEN', 'CLAIMED', 'RECOVERED', 'RETURNED', 'CLOSED'];

export const STATUS_BADGE_CLASSES = {
  OPEN: 'bg-blue-50 text-[#1877F2] border-blue-200',
  CLAIMED: 'bg-amber-50 text-amber-700 border-amber-200',
  RECOVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  RETURNED: 'bg-teal-50 text-teal-700 border-teal-200',
  CLOSED: 'bg-gray-100 text-[#65676B] border-gray-200',
};

export const TYPE_BADGE_CLASSES = {
  LOST: 'bg-rose-50 text-rose-600 border-rose-200',
  FOUND: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGES_PER_ITEM = 5;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
