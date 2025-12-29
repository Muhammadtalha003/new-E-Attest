import { useState } from 'react';
import { useQuery } from 'react-query';
import { format } from 'date-fns';
import { FiSearch, FiFilter, FiDownload, FiActivity, FiUser, FiFile, FiSettings } from 'react-icons/fi';
import { adminAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import Table from '@components/ui/Table';
import { LoadingScreen } from '@components/ui/Spinner';

const AdminAuditLogs = () => {
  const [filters, setFilters] = useState({
    search: '',
    action: '',
    entity: '',
    startDate: '',
    endDate: '',
    page: 1,
  });

  const { data, isLoading, refetch } = useQuery(
    ['auditLogs', filters],
    () => adminAPI.getAuditLogs(filters).then(res => res.data.data),
    { keepPreviousData: true }
  );

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleExport = async () => {
    try {
      const response = await adminAPI.exportAuditLogs(filters);
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-logs-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      a.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  const actionOptions = [
    { value: '', label: 'All Actions' },
    { value: 'create', label: 'Create' },
    { value: 'update', label: 'Update' },
    { value: 'delete', label: 'Delete' },
    { value: 'login', label: 'Login' },
    { value: 'logout', label: 'Logout' },
    { value: 'verify', label: 'Verify' },
    { value: 'approve', label: 'Approve' },
    { value: 'reject', label: 'Reject' },
    { value: 'revoke', label: 'Revoke' },
  ];

  const entityOptions = [
    { value: '', label: 'All Entities' },
    { value: 'user', label: 'User' },
    { value: 'credential', label: 'Credential' },
    { value: 'organization', label: 'Organization' },
    { value: 'verification', label: 'Verification' },
  ];

  const getActionBadge = (action) => {
    const variants = {
      create: 'success',
      update: 'primary',
      delete: 'danger',
      login: 'info',
      logout: 'secondary',
      verify: 'info',
      approve: 'success',
      reject: 'danger',
      revoke: 'warning',
    };
    return <Badge variant={variants[action] || 'secondary'} label={action} />;
  };

  const getEntityIcon = (entity) => {
    const icons = {
      user: FiUser,
      credential: FiFile,
      organization: FiSettings,
      verification: FiActivity,
    };
    const Icon = icons[entity] || FiActivity;
    return <Icon className="w-4 h-4" />;
  };

  return (
    <div>
      <div className="page-header flex justify-between items-start">
        <div>
          <h1 className="page-title">Audit Logs</h1>
          <p className="page-subtitle">View system activity and audit trail</p>
        </div>
        <Button icon={FiDownload} variant="secondary" onClick={handleExport}>
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <FiFilter className="w-5 h-5 text-gray-500" />
          <h3 className="font-medium text-gray-700">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Input
            placeholder="Search..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          <Select
            value={filters.action}
            onChange={(e) => handleFilterChange('action', e.target.value)}
            options={actionOptions}
          />
          <Select
            value={filters.entity}
            onChange={(e) => handleFilterChange('entity', e.target.value)}
            options={entityOptions}
          />
          <Input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
            placeholder="Start Date"
          />
          <Input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            placeholder="End Date"
          />
        </div>
        <div className="flex justify-end mt-4">
          <Button onClick={() => refetch()} icon={FiSearch}>
            Apply Filters
          </Button>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiActivity className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Events</p>
              <p className="text-xl font-bold">{data?.totalCount || 0}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiUser className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">User Actions</p>
              <p className="text-xl font-bold">{data?.userActionsCount || 0}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiFile className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Credential Events</p>
              <p className="text-xl font-bold">{data?.credentialEventsCount || 0}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <FiSettings className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">System Events</p>
              <p className="text-xl font-bold">{data?.systemEventsCount || 0}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Logs Table */}
      <Card padding={false}>
        {data?.logs?.length > 0 ? (
          <>
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.Head>Timestamp</Table.Head>
                  <Table.Head>User</Table.Head>
                  <Table.Head>Action</Table.Head>
                  <Table.Head>Entity</Table.Head>
                  <Table.Head>Details</Table.Head>
                  <Table.Head>IP Address</Table.Head>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {data.logs.map((log) => (
                  <Table.Row key={log.id}>
                    <Table.Cell>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {format(new Date(log.createdAt), 'MMM d, yyyy')}
                        </p>
                        <p className="text-xs text-gray-500">
                          {format(new Date(log.createdAt), 'HH:mm:ss')}
                        </p>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                          <FiUser className="w-4 h-4 text-gray-500" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {log.userName || 'System'}
                          </p>
                          <p className="text-xs text-gray-500">{log.userEmail}</p>
                        </div>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      {getActionBadge(log.action)}
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex items-center gap-2">
                        {getEntityIcon(log.entity)}
                        <span className="capitalize">{log.entity}</span>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <p className="text-sm text-gray-600 max-w-xs truncate">
                        {log.details || '-'}
                      </p>
                    </Table.Cell>
                    <Table.Cell>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {log.ipAddress}
                      </code>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t">
                <p className="text-sm text-gray-500">
                  Showing {((filters.page - 1) * 20) + 1} to {Math.min(filters.page * 20, data.totalCount)} of {data.totalCount} results
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={filters.page === 1}
                    onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={filters.page === data.totalPages}
                    onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <Table.Empty
            icon={FiActivity}
            title="No audit logs found"
            description="No logs match your filter criteria"
          />
        )}
      </Card>
    </div>
  );
};

export default AdminAuditLogs;
