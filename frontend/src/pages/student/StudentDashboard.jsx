import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  FiFileText, 
  FiCheckCircle, 
  FiClock,
  FiEye,
  FiArrowRight,
  FiShare2
} from 'react-icons/fi';
import { studentAPI } from '@services/api';
import { useAuth } from '@context/AuthContext';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import { LoadingScreen } from '@components/ui/Spinner';
import { format } from 'date-fns';

const StudentDashboard = () => {
  const { user } = useAuth();

  const { data: statsData, isLoading: statsLoading } = useQuery(
    'studentStats',
    () => studentAPI.getStats().then(res => res.data.data),
    { staleTime: 30000 }
  );

  const { data: credentials, isLoading: credentialsLoading } = useQuery(
    'studentCredentials',
    () => studentAPI.getCredentials().then(res => res.data.data),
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
      label: 'Verified',
      value: statsData?.verified || 0,
      icon: FiCheckCircle,
      color: 'bg-green-100 text-green-600',
    },
    {
      label: 'Pending',
      value: statsData?.pending || 0,
      icon: FiClock,
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      label: 'Verification Requests',
      value: statsData?.verificationRequests || 0,
      icon: FiEye,
      color: 'bg-purple-100 text-purple-600',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Welcome, {user?.firstName}!</h1>
        <p className="page-subtitle">View and manage your academic credentials</p>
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
        {/* Credentials List */}
        <div className="lg:col-span-2">
          <Card>
            <Card.Header>
              <Card.Title>My Credentials</Card.Title>
              <Link 
                to="/student/credentials" 
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                View All <FiArrowRight className="w-4 h-4" />
              </Link>
            </Card.Header>

            <div className="space-y-4">
              {credentials?.length > 0 ? (
                credentials.slice(0, 3).map((credential) => (
                  <Link
                    key={credential.id}
                    to={`/student/credentials/${credential.id}`}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        credential.status === 'approved' 
                          ? 'bg-green-100' 
                          : 'bg-yellow-100'
                      }`}>
                        {credential.status === 'approved' ? (
                          <FiCheckCircle className="w-6 h-6 text-green-600" />
                        ) : (
                          <FiClock className="w-6 h-6 text-yellow-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {credential.degreeTitle}
                        </p>
                        <p className="text-sm text-gray-500">
                          {credential.program} • {credential.universityName}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge status={credential.status} />
                      {credential.verifiedAt && (
                        <p className="text-xs text-gray-400 mt-1">
                          Verified {format(new Date(credential.verifiedAt), 'MMM d, yyyy')}
                        </p>
                      )}
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FiFileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p className="font-medium">No credentials yet</p>
                  <p className="text-sm">Your verified credentials will appear here</p>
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
              <Link to="/student/credentials" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <FiFileText className="w-4 h-4 mr-2" />
                  View All Credentials
                </Button>
              </Link>
              <Link to="/student/verification-requests" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <FiEye className="w-4 h-4 mr-2" />
                  Verification Requests
                </Button>
              </Link>
            </div>
          </Card>

          {/* Info Card */}
          <Card className="bg-blue-50 border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">Need Help?</h3>
            <p className="text-sm text-blue-700 mb-4">
              If you have questions about your credentials or verification status, 
              contact your university's registrar office.
            </p>
            <Button variant="outline" size="sm">
              Contact Support
            </Button>
          </Card>

          {/* Verified Credential Highlight */}
          {credentials?.find(c => c.status === 'approved') && (
            <Card className="bg-green-50 border-green-200">
              <div className="flex items-center gap-3 mb-3">
                <FiCheckCircle className="w-8 h-8 text-green-600" />
                <div>
                  <p className="font-semibold text-green-900">Verified Credential</p>
                  <p className="text-sm text-green-700">Ready to share</p>
                </div>
              </div>
              <Link to={`/student/credentials/${credentials.find(c => c.status === 'approved').id}`}>
                <Button variant="success" size="sm" icon={FiShare2} className="w-full">
                  Share Credential
                </Button>
              </Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
