import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  FiClock, 
  FiCheckCircle, 
  FiXCircle,
  FiAlertTriangle,
  FiArrowRight,
  FiActivity
} from 'react-icons/fi';
import { hecAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import { LoadingScreen } from '@components/ui/Spinner';
import { format } from 'date-fns';

const HECDashboard = () => {
  const { data: statsData, isLoading: statsLoading } = useQuery(
    'hecStats',
    () => hecAPI.getStats().then(res => res.data.data),
    { staleTime: 30000 }
  );

  const { data: pendingCredentials, isLoading: pendingLoading } = useQuery(
    'pendingCredentials',
    () => hecAPI.getPending({ limit: 5 }).then(res => res.data.data.credentials),
    { staleTime: 30000 }
  );

  if (statsLoading || pendingLoading) {
    return <LoadingScreen />;
  }

  const stats = [
    {
      label: 'Pending Verification',
      value: statsData?.pending || 0,
      icon: FiClock,
      color: 'bg-yellow-100 text-yellow-600',
      urgent: true,
    },
    {
      label: 'Approved Today',
      value: statsData?.approvedToday || 0,
      icon: FiCheckCircle,
      color: 'bg-green-100 text-green-600',
    },
    {
      label: 'Rejected Today',
      value: statsData?.rejectedToday || 0,
      icon: FiXCircle,
      color: 'bg-red-100 text-red-600',
    },
    {
      label: 'Total Revocations',
      value: statsData?.revoked || 0,
      icon: FiAlertTriangle,
      color: 'bg-gray-100 text-gray-600',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">HEC Verifier Dashboard</h1>
        <p className="page-subtitle">Verify and manage degree attestation requests</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <Card key={index} className={stat.urgent && stat.value > 0 ? 'ring-2 ring-yellow-400' : ''}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="stat-value">{stat.value}</p>
                <p className="stat-label">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Verifications */}
        <div className="lg:col-span-2">
          <Card>
            <Card.Header>
              <Card.Title>Pending Verifications</Card.Title>
              <Link 
                to="/hec/pending" 
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                View All <FiArrowRight className="w-4 h-4" />
              </Link>
            </Card.Header>

            <div className="space-y-4">
              {pendingCredentials?.length > 0 ? (
                pendingCredentials.map((credential) => (
                  <Link
                    key={credential.id}
                    to={`/hec/pending/${credential.id}`}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {credential.studentName}
                      </p>
                      <p className="text-sm text-gray-500">
                        {credential.registrationNumber} • {credential.universityName || 'University'}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge status={credential.status} />
                      <p className="text-xs text-gray-400 mt-1">
                        {format(new Date(credential.submittedAt), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FiCheckCircle className="w-12 h-12 mx-auto mb-2 text-green-300" />
                  <p className="font-medium text-green-600">All caught up!</p>
                  <p className="text-sm">No pending verifications at the moment</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Quick Actions & Stats */}
        <div className="space-y-6">
          <Card>
            <Card.Title className="mb-4">Quick Actions</Card.Title>
            <div className="space-y-3">
              <Link to="/hec/pending" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <FiClock className="w-4 h-4 mr-2" />
                  Review Pending ({statsData?.pending || 0})
                </Button>
              </Link>
              <Link to="/hec/credentials" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <FiCheckCircle className="w-4 h-4 mr-2" />
                  All Credentials
                </Button>
              </Link>
              <Link to="/hec/revocations" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <FiAlertTriangle className="w-4 h-4 mr-2" />
                  Manage Revocations
                </Button>
              </Link>
            </div>
          </Card>

          <Card>
            <Card.Title className="mb-4">This Week's Activity</Card.Title>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Approved</span>
                <span className="font-semibold text-green-600">
                  {statsData?.approvedThisWeek || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Rejected</span>
                <span className="font-semibold text-red-600">
                  {statsData?.rejectedThisWeek || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Processing Time (Avg)</span>
                <span className="font-semibold text-gray-900">
                  {statsData?.avgProcessingTime || '2.5'} days
                </span>
              </div>
            </div>
          </Card>

          <Card className="bg-primary-50 border-primary-200">
            <div className="flex items-center gap-3">
              <FiActivity className="w-8 h-8 text-primary-600" />
              <div>
                <p className="font-semibold text-primary-900">
                  Total Verified
                </p>
                <p className="text-2xl font-bold text-primary-600">
                  {statsData?.totalVerified || 0}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default HECDashboard;
