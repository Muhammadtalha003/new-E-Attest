import { format, formatDistance, parseISO, isValid } from 'date-fns';

/**
 * Format a date string or Date object
 */
export const formatDate = (date, formatStr = 'MMM d, yyyy') => {
  if (!date) return '-';
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return isValid(dateObj) ? format(dateObj, formatStr) : '-';
};

/**
 * Format a date with time
 */
export const formatDateTime = (date) => {
  return formatDate(date, 'MMM d, yyyy h:mm a');
};

/**
 * Get relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date) => {
  if (!date) return '-';
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return isValid(dateObj) ? formatDistance(dateObj, new Date(), { addSuffix: true }) : '-';
};

/**
 * Truncate text with ellipsis
 */
export const truncate = (text, length = 50) => {
  if (!text) return '';
  return text.length > length ? `${text.substring(0, length)}...` : text;
};

/**
 * Capitalize first letter
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Convert string to title case
 */
export const toTitleCase = (str) => {
  if (!str) return '';
  return str.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
};

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Generate initials from name
 */
export const getInitials = (name) => {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate CNIC format (Pakistani National ID)
 */
export const isValidCNIC = (cnic) => {
  const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
  return cnicRegex.test(cnic);
};

/**
 * Format CNIC with dashes
 */
export const formatCNIC = (cnic) => {
  if (!cnic) return '';
  const digits = cnic.replace(/\D/g, '');
  if (digits.length !== 13) return cnic;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
};

/**
 * Generate a random string/ID
 */
export const generateId = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Debounce function
 */
export const debounce = (func, wait = 300) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
};

/**
 * Deep clone an object
 */
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Check if object is empty
 */
export const isEmpty = (obj) => {
  if (!obj) return true;
  if (Array.isArray(obj)) return obj.length === 0;
  if (typeof obj === 'object') return Object.keys(obj).length === 0;
  return false;
};

/**
 * Get nested object property safely
 */
export const getNestedValue = (obj, path, defaultValue = undefined) => {
  const keys = path.split('.');
  let result = obj;
  for (const key of keys) {
    if (result === null || result === undefined) return defaultValue;
    result = result[key];
  }
  return result ?? defaultValue;
};

/**
 * Convert object to query string
 */
export const toQueryString = (params) => {
  return Object.entries(params)
    .filter(([_, value]) => value !== null && value !== undefined && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
};

/**
 * Parse query string to object
 */
export const parseQueryString = (queryString) => {
  const params = new URLSearchParams(queryString);
  const result = {};
  for (const [key, value] of params) {
    result[key] = value;
  }
  return result;
};

/**
 * Download blob as file
 */
export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

/**
 * Get credential status color
 */
export const getStatusColor = (status) => {
  const colors = {
    draft: 'secondary',
    pending: 'warning',
    submitted: 'info',
    approved: 'success',
    verified: 'success',
    rejected: 'danger',
    revoked: 'danger',
    expired: 'secondary',
  };
  return colors[status?.toLowerCase()] || 'secondary';
};

/**
 * Get credential status label
 */
export const getStatusLabel = (status) => {
  const labels = {
    draft: 'Draft',
    pending: 'Pending',
    submitted: 'Submitted',
    approved: 'Approved',
    verified: 'Verified',
    rejected: 'Rejected',
    revoked: 'Revoked',
    expired: 'Expired',
  };
  return labels[status?.toLowerCase()] || status;
};

/**
 * Get role display name
 */
export const getRoleLabel = (role) => {
  const labels = {
    super_admin: 'Super Admin',
    university_admin: 'University Admin',
    hec_verifier: 'HEC Verifier',
    student: 'Student',
  };
  return labels[role] || role;
};

/**
 * Get degree type label
 */
export const getDegreeTypeLabel = (type) => {
  const labels = {
    bachelor: "Bachelor's Degree",
    master: "Master's Degree",
    phd: 'Ph.D.',
    diploma: 'Diploma',
    certificate: 'Certificate',
  };
  return labels[type?.toLowerCase()] || type;
};

/**
 * Format GPA
 */
export const formatGPA = (gpa, scale = 4.0) => {
  if (!gpa) return '-';
  return `${parseFloat(gpa).toFixed(2)}/${scale}`;
};

/**
 * Calculate percentage from GPA
 */
export const gpaToPercentage = (gpa, scale = 4.0) => {
  if (!gpa) return 0;
  return ((gpa / scale) * 100).toFixed(1);
};

export default {
  formatDate,
  formatDateTime,
  formatRelativeTime,
  truncate,
  capitalize,
  toTitleCase,
  formatFileSize,
  getInitials,
  isValidEmail,
  isValidCNIC,
  formatCNIC,
  generateId,
  debounce,
  deepClone,
  isEmpty,
  getNestedValue,
  toQueryString,
  parseQueryString,
  downloadFile,
  getStatusColor,
  getStatusLabel,
  getRoleLabel,
  getDegreeTypeLabel,
  formatGPA,
  gpaToPercentage,
};
