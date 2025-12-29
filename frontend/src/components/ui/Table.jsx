import clsx from 'clsx';

const Table = ({ children, className }) => {
  return (
    <div className="table-container">
      <table className={clsx('table', className)}>
        {children}
      </table>
    </div>
  );
};

const TableHeader = ({ children, className }) => {
  return (
    <thead className={className}>
      {children}
    </thead>
  );
};

const TableBody = ({ children, className }) => {
  return (
    <tbody className={className}>
      {children}
    </tbody>
  );
};

const TableRow = ({ children, className, onClick }) => {
  return (
    <tr 
      className={clsx(onClick && 'cursor-pointer', className)} 
      onClick={onClick}
    >
      {children}
    </tr>
  );
};

const TableHead = ({ children, className }) => {
  return (
    <th className={className}>
      {children}
    </th>
  );
};

const TableCell = ({ children, className }) => {
  return (
    <td className={className}>
      {children}
    </td>
  );
};

const EmptyState = ({ 
  icon: Icon, 
  title, 
  description, 
  action 
}) => {
  return (
    <div className="text-center py-12">
      {Icon && (
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Icon className="w-8 h-8 text-gray-400" />
        </div>
      )}
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      {description && (
        <p className="text-gray-500 mb-4">{description}</p>
      )}
      {action}
    </div>
  );
};

Table.Header = TableHeader;
Table.Body = TableBody;
Table.Row = TableRow;
Table.Head = TableHead;
Table.Cell = TableCell;
Table.Empty = EmptyState;

export default Table;
