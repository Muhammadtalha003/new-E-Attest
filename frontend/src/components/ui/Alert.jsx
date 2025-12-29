import clsx from 'clsx';
import { FiAlertCircle, FiCheckCircle, FiInfo, FiAlertTriangle } from 'react-icons/fi';

const Alert = ({ 
  type = 'info', 
  title, 
  children, 
  className,
  icon: CustomIcon 
}) => {
  const config = {
    info: {
      icon: FiInfo,
      className: 'bg-blue-50 border-blue-200 text-blue-800',
      iconClass: 'text-blue-500',
    },
    success: {
      icon: FiCheckCircle,
      className: 'bg-green-50 border-green-200 text-green-800',
      iconClass: 'text-green-500',
    },
    warning: {
      icon: FiAlertTriangle,
      className: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      iconClass: 'text-yellow-500',
    },
    error: {
      icon: FiAlertCircle,
      className: 'bg-red-50 border-red-200 text-red-800',
      iconClass: 'text-red-500',
    },
  };

  const { icon: Icon, className: typeClassName, iconClass } = config[type];
  const DisplayIcon = CustomIcon || Icon;

  return (
    <div
      className={clsx(
        'flex gap-3 p-4 rounded-lg border',
        typeClassName,
        className
      )}
    >
      <DisplayIcon className={clsx('w-5 h-5 flex-shrink-0 mt-0.5', iconClass)} />
      <div>
        {title && <p className="font-medium mb-1">{title}</p>}
        <div className="text-sm">{children}</div>
      </div>
    </div>
  );
};

export default Alert;
