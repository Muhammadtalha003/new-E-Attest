import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  FiUsers, 
  FiShield, 
  FiFileText,
  FiActivity,
  FiArrowRight,
  FiTrendingUp
} from 'react-icons/fi';
import { adminAPI } from '@services/api';
import Card from '@components/ui/Card';
import { LoadingScreen } from '@components/ui/Spinner';

const AdminDashboard = () => {
  const { data: stats, isLoading } = useQuery(
    'adminStats',
    () => adminAPI.getStats().then(res => res.data.data),
    { staleTime: 30000 }
  );

  if (isLoading) {
    return <LoadingScreen />;
  }

  const statCards = [
    {
      label: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: FiUsers,
      color: 'bg-blue-100 text-blue-600',
      link: '/admin/users',
    },
    {
      label: 'Organizations',
      value: stats?.totalOrganizations || 0,
      icon: FiShield,
      color: 'bg-green-100 text-green-600',
      link: '/admin/organizations',
    },
    {
      label: 'Total Credentials',
      value: stats?.totalCredentials || 0,
      icon: FiFileText,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      label: 'Audit Logs',
      value: stats?.totalAuditLogs || 0,
      icon: FiActivity,
      color: 'bg-orange-100 text-orange-600',
      link: '/admin/audit-logs',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">System administration and monitoring</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <Card key={index}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="stat-value">{stat.value}</p>
                <p className="stat-label">{stat.label}</p>
              </div>
              {stat.link && (
                <Link to={stat.link}>
                  <FiArrowRight className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                </Link>
              )}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Distribution */}
        <Card>
          <Card.Title className="mb-4">User Distribution</Card.Title>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">University Admins</span>
              <span className="font-semibold">{stats?.usersByRole?.university_admin || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">HEC Verifiers</span>
              <span className="font-semibold">{stats?.usersByRole?.hec_verifier || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Students</span>
              <span className="font-semibold">{stats?.usersByRole?.student || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Super Admins</span>
              <span className="font-semibold">{stats?.usersByRole?.super_admin || 0}</span>
            </div>
          </div>
        </Card>

        {/* Credential Status */}
        <Card>
          <Card.Title className="mb-4">Credential Status</Card.Title>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Approved</span>
              <span className="font-semibold text-green-600">
                {stats?.credentialsByStatus?.approved || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Pending</span>
              <span className="font-semibold text-yellow-600">
                {stats?.credentialsByStatus?.pending || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Rejected</span>
              <span className="font-semibold text-red-600">
                {stats?.credentialsByStatus?.rejected || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Revoked</span>
              <span className="font-semibold text-gray-600">
                {stats?.credentialsByStatus?.revoked || 0}
              </span>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card>
          <Card.Title className="mb-4">Quick Actions</Card.Title>
          <div className="space-y-3">
            <Link to="/admin/users" className="block">
              <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <p className="font-medium text-gray-900">Manage Users</p>
                <p className="text-sm text-gray-500">Add, edit, or deactivate users</p>
              </button>
            </Link>
            <Link to="/admin/organizations" className="block">
              <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <p className="font-medium text-gray-900">Manage Organizations</p>
                <p className="text-sm text-gray-500">Configure universities and HEC</p>
              </button>
            </Link>
            <Link to="/admin/audit-logs" className="block">
              <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <p className="font-medium text-gray-900">View Audit Logs</p>
                <p className="text-sm text-gray-500">Review system activity</p>
              </button>
            </Link>
          </div>
        </Card>
      </div>

      {/* System Health */}
      <Card className="mt-6">
        <div className="flex items-center justify-between mb-4">
          <Card.Title>System Status</Card.Title>
          <span className="flex items-center gap-2 text-sm text-green-600">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            All Systems Operational
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600">API Server</p>
            <p className="font-semibold text-green-600">Online</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600">Database</p>
            <p className="font-semibold text-green-600">Connected</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600">Blockchain Network</p>
            <p className="font-semibold text-green-600">Synced</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600">Last Backup</p>
            <p className="font-semibold text-gray-600">2 hours ago</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdminDashboard;
