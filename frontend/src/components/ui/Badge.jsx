import clsx from 'clsx';

const statusConfig = {
  pending_submission: {
    label: 'Pending Submission',
    className: 'status-pending',
  },
  submitted: {
    label: 'Submitted',
    className: 'status-submitted',
  },
  pending_verification: {
    label: 'Pending Verification',
    className: 'status-pending',
  },
  under_review: {
    label: 'Under Review',
    className: 'status-submitted',
  },
  approved: {
    label: 'Approved',
    className: 'status-approved',
  },
  rejected: {
    label: 'Rejected',
    className: 'status-rejected',
  },
  revoked: {
    label: 'Revoked',
    className: 'status-revoked',
  },
  active: {
    label: 'Active',
    className: 'status-approved',
  },
  inactive: {
    label: 'Inactive',
    className: 'status-revoked',
  },
  verified: {
    label: 'Verified',
    className: 'status-approved',
  },
  expired: {
    label: 'Expired',
    className: 'status-revoked',
  },
};

const Badge = ({ status, label, variant, className }) => {
  const config = statusConfig[status] || {};
  
  const variants = {
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    gray: 'badge-gray',
  };

  return (
    <span
      className={clsx(
        'badge',
        variant ? variants[variant] : config.className,
        className
      )}
    >
      {label || config.label || status}
    </span>
  );
};

export default Badge;
