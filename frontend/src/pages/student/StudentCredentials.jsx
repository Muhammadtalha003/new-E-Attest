import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { FiFileText, FiEye, FiCheckCircle, FiClock, FiXCircle } from 'react-icons/fi';
import { studentAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import { LoadingScreen } from '@components/ui/Spinner';

const StudentCredentials = () => {
  const { data: credentials, isLoading } = useQuery(
    'studentCredentials',
    () => studentAPI.getCredentials().then(res => res.data.data)
  );

  if (isLoading) {
    return <LoadingScreen />;
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <FiCheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <FiXCircle className="w-5 h-5 text-red-600" />;
      default:
        return <FiClock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-50 border-green-200';
      case 'rejected':
        return 'bg-red-50 border-red-200';
      case 'revoked':
        return 'bg-gray-50 border-gray-300';
      default:
        return 'bg-yellow-50 border-yellow-200';
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Credentials</h1>
        <p className="page-subtitle">
          View and share your verified academic credentials
        </p>
      </div>

      {credentials?.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {credentials.map((credential) => (
            <Card 
              key={credential.id} 
              className={`border-2 ${getStatusColor(credential.status)}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    credential.status === 'approved' 
                      ? 'bg-green-100' 
                      : credential.status === 'rejected'
                        ? 'bg-red-100'
                        : 'bg-yellow-100'
                  }`}>
                    {getStatusIcon(credential.status)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {credential.degreeTitle}
                    </h3>
                    <p className="text-sm text-gray-500">{credential.program}</p>
                  </div>
                </div>
                <Badge status={credential.status} />
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">University</span>
                  <span className="text-gray-900 text-sm font-medium">
                    {credential.universityName || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">CGPA</span>
                  <span className="text-gray-900 text-sm font-medium">
                    {credential.cgpa}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Graduation</span>
                  <span className="text-gray-900 text-sm font-medium">
                    {credential.graduationDate 
                      ? format(new Date(credential.graduationDate), 'MMM yyyy')
                      : 'N/A'
                    }
                  </span>
                </div>
                {credential.status === 'approved' && credential.verifiedAt && (
                  <div className="flex justify-between">
                    <span className="text-gray-500 text-sm">Verified On</span>
                    <span className="text-green-600 text-sm font-medium">
                      {format(new Date(credential.verifiedAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                )}
              </div>

              {credential.status === 'approved' && credential.verificationCode && (
                <div className="p-3 bg-white rounded-lg border border-gray-200 mb-4 text-center">
                  <p className="text-xs text-gray-500 mb-1">Verification Code</p>
                  <p className="font-mono text-lg font-bold text-primary-600">
                    {credential.verificationCode}
                  </p>
                </div>
              )}

              <Link to={`/student/credentials/${credential.id}`}>
                <Button variant="outline" className="w-full" icon={FiEye}>
                  View Details
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <FiFileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Credentials Yet
          </h3>
          <p className="text-gray-500 max-w-md mx-auto">
            Your academic credentials will appear here once your university 
            submits them for HEC verification.
          </p>
        </Card>
      )}
    </div>
  );
};

export default StudentCredentials;
