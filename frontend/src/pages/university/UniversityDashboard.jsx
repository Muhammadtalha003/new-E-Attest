import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  FiFileText, 
  FiClock, 
  FiCheckCircle, 
  FiXCircle,
  FiPlus,
  FiTrendingUp,
  FiArrowRight
} from 'react-icons/fi';
import { credentialsAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import { LoadingScreen } from '@components/ui/Spinner';
import { format } from 'date-fns';

const UniversityDashboard = () => {
  const { data: statsData, isLoading: statsLoading } = useQuery(
    'universityStats',
    () => credentialsAPI.getStats().then(res => res.data.data),
    { staleTime: 30000 }
  );

  const { data: recentCredentials, isLoading: credentialsLoading } = useQuery(
    'recentCredentials',
    () => credentialsAPI.getAll({ limit: 5 }).then(res => res.data.data.credentials),
    { staleTime: 30000 }
  );

  if (statsLoading || credentialsLoading) {
    return <LoadingScreen />;
  }

  const stats = [
    {
      label: 'Total Credentials',
      value: statsData?.total || 0,
      icon: FiFileText,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Pending Submission',
      value: statsData?.pendingSubmission || 0,
      icon: FiClock,
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      label: 'Approved',
      value: statsData?.approved || 0,
      icon: FiCheckCircle,
      color: 'bg-green-100 text-green-600',
    },
    {
      label: 'Rejected',
      value: statsData?.rejected || 0,
      icon: FiXCircle,
      color: 'bg-red-100 text-red-600',
    },
  ];

  return (
    <div>
      <div className="page-header flex justify-between items-start">
        <div>
          <h1 className="page-title">University Dashboard</h1>
          <p className="page-subtitle">Manage and track degree credentials</p>
        </div>
        <Link to="/university/credentials/new">
          <Button icon={FiPlus}>New Credential</Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <Card key={index}>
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
        {/* Recent Credentials */}
        <div className="lg:col-span-2">
          <Card>
            <Card.Header>
              <Card.Title>Recent Credentials</Card.Title>
              <Link 
                to="/university/credentials" 
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                View All <FiArrowRight className="w-4 h-4" />
              </Link>
            </Card.Header>

            <div className="space-y-4">
              {recentCredentials?.length > 0 ? (
                recentCredentials.map((credential) => (
                  <Link
                    key={credential.id}
                    to={`/university/credentials/${credential.id}`}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {credential.studentName}
                      </p>
                      <p className="text-sm text-gray-500">
                        {credential.registrationNumber} • {credential.degreeTitle}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge status={credential.status} />
                      <p className="text-xs text-gray-400 mt-1">
                        {format(new Date(credential.createdAt), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FiFileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No credentials yet</p>
                  <Link to="/university/credentials/new">
                    <Button variant="outline" size="sm" className="mt-4">
                      Create First Credential
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <Card>
            <Card.Title className="mb-4">Quick Actions</Card.Title>
            <div className="space-y-3">
              <Link to="/university/credentials/new" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <FiPlus className="w-4 h-4 mr-2" />
                  Create New Credential
                </Button>
              </Link>
              <Link to="/university/students" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <FiFileText className="w-4 h-4 mr-2" />
                  Search Students
                </Button>
              </Link>
              <Link to="/university/credentials?status=pending_submission" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <FiClock className="w-4 h-4 mr-2" />
                  View Pending
                </Button>
              </Link>
            </div>
          </Card>

          <Card>
            <Card.Title className="mb-4">This Month</Card.Title>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <FiTrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {statsData?.thisMonth || 0}
                </p>
                <p className="text-sm text-gray-500">Credentials Submitted</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default UniversityDashboard;
