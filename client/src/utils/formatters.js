import { format, formatDistanceToNow, parseISO } from 'date-fns';

export const formatDate = (dateValue) => {
  if (!dateValue) return '';
  try {
    const date = typeof dateValue === 'string' ? parseISO(dateValue) : new Date(dateValue);
    return format(date, 'MMM d, yyyy');
  } catch {
    return String(dateValue);
  }
};

export const formatRelativeTime = (dateValue) => {
  if (!dateValue) return '';
  try {
    const date = typeof dateValue === 'string' ? parseISO(dateValue) : new Date(dateValue);
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return '';
  }
};

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getOptimizedImageUrl = (imageUrl) => {
  try {
    const url = new URL(imageUrl);
    if (url.hostname !== 'res.cloudinary.com') return imageUrl;

    const uploadPath = '/image/upload/';
    const uploadIndex = url.pathname.indexOf(uploadPath);
    if (uploadIndex === -1) return imageUrl;

    const afterUpload = url.pathname.slice(uploadIndex + uploadPath.length);
    if (afterUpload.startsWith('f_auto,q_auto/')) return imageUrl;

    url.pathname = `${url.pathname.slice(0, uploadIndex + uploadPath.length)}f_auto,q_auto/${afterUpload}`;
    return url.href;
  } catch {
    return imageUrl;
  }
};

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback;
};
