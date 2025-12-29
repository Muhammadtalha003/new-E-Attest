// Application constants

export const APP_NAME = 'E-Attestation System';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Blockchain-based Degree Verification and E-Attestation System';

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const API_TIMEOUT = 30000;

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  THEME: 'theme',
  LANGUAGE: 'language',
  SIDEBAR_COLLAPSED: 'sidebar_collapsed',
};

// User Roles
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  UNIVERSITY_ADMIN: 'university_admin',
  HEC_VERIFIER: 'hec_verifier',
  STUDENT: 'student',
};

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.UNIVERSITY_ADMIN]: 'University Admin',
  [ROLES.HEC_VERIFIER]: 'HEC Verifier',
  [ROLES.STUDENT]: 'Student',
};

// Credential Statuses
export const CREDENTIAL_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  SUBMITTED: 'submitted',
  UNDER_REVIEW: 'under_review',
  APPROVED: 'approved',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  REVOKED: 'revoked',
  EXPIRED: 'expired',
};

export const STATUS_LABELS = {
  [CREDENTIAL_STATUS.DRAFT]: 'Draft',
  [CREDENTIAL_STATUS.PENDING]: 'Pending',
  [CREDENTIAL_STATUS.SUBMITTED]: 'Submitted',
  [CREDENTIAL_STATUS.UNDER_REVIEW]: 'Under Review',
  [CREDENTIAL_STATUS.APPROVED]: 'Approved',
  [CREDENTIAL_STATUS.VERIFIED]: 'Verified',
  [CREDENTIAL_STATUS.REJECTED]: 'Rejected',
  [CREDENTIAL_STATUS.REVOKED]: 'Revoked',
  [CREDENTIAL_STATUS.EXPIRED]: 'Expired',
};

export const STATUS_COLORS = {
  [CREDENTIAL_STATUS.DRAFT]: 'secondary',
  [CREDENTIAL_STATUS.PENDING]: 'warning',
  [CREDENTIAL_STATUS.SUBMITTED]: 'info',
  [CREDENTIAL_STATUS.UNDER_REVIEW]: 'info',
  [CREDENTIAL_STATUS.APPROVED]: 'success',
  [CREDENTIAL_STATUS.VERIFIED]: 'success',
  [CREDENTIAL_STATUS.REJECTED]: 'danger',
  [CREDENTIAL_STATUS.REVOKED]: 'danger',
  [CREDENTIAL_STATUS.EXPIRED]: 'secondary',
};

// Degree Types
export const DEGREE_TYPES = [
  { value: 'bachelor', label: "Bachelor's Degree" },
  { value: 'master', label: "Master's Degree" },
  { value: 'phd', label: 'Ph.D.' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'certificate', label: 'Certificate' },
  { value: 'associate', label: 'Associate Degree' },
];

// Program Types
export const PROGRAM_TYPES = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'online', label: 'Online' },
  { value: 'distance', label: 'Distance Learning' },
  { value: 'evening', label: 'Evening Program' },
  { value: 'weekend', label: 'Weekend Program' },
];

// Grading Scales
export const GRADING_SCALES = [
  { value: '4.0', label: '4.0 Scale' },
  { value: '5.0', label: '5.0 Scale' },
  { value: 'percentage', label: 'Percentage' },
  { value: 'letter', label: 'Letter Grade' },
];

// Organization Types
export const ORGANIZATION_TYPES = [
  { value: 'university', label: 'University' },
  { value: 'college', label: 'College' },
  { value: 'institute', label: 'Institute' },
  { value: 'hec', label: 'Higher Education Commission' },
  { value: 'government', label: 'Government' },
  { value: 'corporate', label: 'Corporate' },
];

// Pakistan Cities
export const PAKISTAN_CITIES = [
  'Islamabad',
  'Karachi',
  'Lahore',
  'Peshawar',
  'Quetta',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Hyderabad',
  'Gujranwala',
  'Sialkot',
  'Abbottabad',
  'Mardan',
  'Sukkur',
  'Bahawalpur',
  'Sargodha',
  'Larkana',
  'Sheikhupura',
  'Jhang',
  'Rahim Yar Khan',
];

// File Upload Constraints
export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'application/pdf'],
  ALLOWED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.pdf'],
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM d, yyyy',
  DISPLAY_WITH_TIME: 'MMM d, yyyy h:mm a',
  INPUT: 'yyyy-MM-dd',
  ISO: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
};

// Validation Rules
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  CNIC_PATTERN: /^\d{5}-\d{7}-\d{1}$/,
  PHONE_PATTERN: /^(\+92|0)[0-9]{10}$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

// Toast Configuration
export const TOAST_CONFIG = {
  position: 'top-right',
  duration: 4000,
  style: {
    borderRadius: '8px',
    background: '#333',
    color: '#fff',
  },
};

// Query Keys for React Query
export const QUERY_KEYS = {
  // Auth
  USER: 'user',
  USERS: 'users',
  
  // Credentials
  CREDENTIALS: 'credentials',
  CREDENTIAL: 'credential',
  CREDENTIAL_HISTORY: 'credentialHistory',
  
  // HEC
  PENDING_VERIFICATIONS: 'pendingVerifications',
  REVOCATIONS: 'revocations',
  
  // Student
  MY_CREDENTIALS: 'myCredentials',
  VERIFICATION_REQUESTS: 'verificationRequests',
  
  // Admin
  STATS: 'stats',
  ORGANIZATIONS: 'organizations',
  AUDIT_LOGS: 'auditLogs',
  
  // ERP
  ERP_STUDENTS: 'erpStudents',
  ERP_STUDENT: 'erpStudent',
};

// Navigation Links
export const NAV_LINKS = {
  public: [
    { label: 'Home', href: '/' },
    { label: 'Verify', href: '/verify' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  university: [
    { label: 'Dashboard', href: '/university', icon: 'dashboard' },
    { label: 'Credentials', href: '/university/credentials', icon: 'certificate' },
    { label: 'Students', href: '/university/students', icon: 'users' },
  ],
  hec: [
    { label: 'Dashboard', href: '/hec', icon: 'dashboard' },
    { label: 'Pending', href: '/hec/pending', icon: 'clock' },
    { label: 'Credentials', href: '/hec/credentials', icon: 'certificate' },
    { label: 'Revocations', href: '/hec/revocations', icon: 'ban' },
  ],
  student: [
    { label: 'Dashboard', href: '/student', icon: 'dashboard' },
    { label: 'My Credentials', href: '/student/credentials', icon: 'certificate' },
    { label: 'Verifications', href: '/student/verifications', icon: 'check' },
  ],
  admin: [
    { label: 'Dashboard', href: '/admin', icon: 'dashboard' },
    { label: 'Users', href: '/admin/users', icon: 'users' },
    { label: 'Organizations', href: '/admin/organizations', icon: 'building' },
    { label: 'Audit Logs', href: '/admin/audit-logs', icon: 'activity' },
  ],
};

export default {
  APP_NAME,
  APP_VERSION,
  API_BASE_URL,
  STORAGE_KEYS,
  ROLES,
  CREDENTIAL_STATUS,
  DEGREE_TYPES,
  PROGRAM_TYPES,
  ORGANIZATION_TYPES,
  PAKISTAN_CITIES,
  FILE_UPLOAD,
  PAGINATION,
  DATE_FORMATS,
  VALIDATION,
  TOAST_CONFIG,
  QUERY_KEYS,
  NAV_LINKS,
};
