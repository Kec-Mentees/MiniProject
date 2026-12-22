import { INDIA_BOUNDS } from '../data/constants';

export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_PROJECT_EXTENSIONS = ['.pdf', '.zip', '.pptx', '.docx'];
export const ALLOWED_PROJECT_MIMES = [
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
export const MAX_PROJECT_BYTES = 10 * 1024 * 1024; // 10 MB

const EMAIL_PATTERN =
  /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])$/;

export function trimText(val) {
  return typeof val === 'string' ? val.trim() : '';
}

export function getWords(text) {
  const trimmed = trimText(text);
  if (!trimmed) return [];
  return trimmed.split(/\s+/).filter(Boolean);
}

export function countWords(text) {
  return getWords(text).length;
}

export function countUniqueWords(text) {
  const words = getWords(text).map((w) => w.toLowerCase().replace(/^[^\w]+|[^\w]+$/g, '')).filter(Boolean);
  return new Set(words).size;
}

export function isValidEmail(email) {
  const trimmed = trimText(email);
  const atIndex = trimmed.indexOf('@');
  return (
    trimmed.length <= 254 &&
    atIndex > 0 &&
    atIndex <= 64 &&
    EMAIL_PATTERN.test(trimmed)
  );
}

export function isValidName(name) {
  const trimmed = trimText(name);
  return trimmed.length >= 3 && trimmed.length <= 50 && /^[A-Za-z.\s]+$/.test(trimmed);
}

export function isValidPhone(phone) {
  const trimmed = trimText(phone);
  return /^[6-9]\d{9}$/.test(trimmed);
}

export function isValidSignupPassword(password) {
  if (typeof password !== 'string') return false;
  if (password.length < 8) return false;
  if (/\s/.test(password)) return false;
  return /[A-Za-z]/.test(password) && /\d/.test(password);
}

export function isInsideIndia(location) {
  if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
    return false;
  }
  const { lat, lng } = location;
  return (
    lat >= INDIA_BOUNDS.minLat &&
    lat <= INDIA_BOUNDS.maxLat &&
    lng >= INDIA_BOUNDS.minLng &&
    lng <= INDIA_BOUNDS.maxLng
  );
}

export function isValidHttpsUrl(urlString) {
  const trimmed = trimText(urlString);
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validatePhotoFile(file) {
  if (!file) return 'Photo is required';
  if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
    return 'Only JPG, PNG, or WEBP images are allowed';
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return 'Photo size must be 5 MB or less';
  }
  return null;
}

export function validateProjectFile(file) {
  if (!file) return null;
  const lowerName = (file.name || '').toLowerCase();
  const hasValidExt = ALLOWED_PROJECT_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = ALLOWED_PROJECT_MIMES.includes(file.type);
  if (!hasValidExt && !hasValidMime) {
    return 'Only PDF, ZIP, PPTX, or DOCX files are allowed';
  }
  if (file.size > MAX_PROJECT_BYTES) {
    return 'File size must be 10 MB or less';
  }
  return null;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  return `${formatDate(isoString)}, ${formatTime(isoString)}`;
}
