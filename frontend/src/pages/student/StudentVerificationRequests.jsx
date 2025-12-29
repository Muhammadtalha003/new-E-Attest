import { useQuery } from 'react-query';
import { format } from 'date-fns';
import { FiEye, FiGlobe, FiUser, FiCalendar } from 'react-icons/fi';
import { studentAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Table from '@components/ui/Table';
import { LoadingScreen } from '@components/ui/Spinner';

const StudentVerificationRequests = () => {
  const { data: requests, isLoading } = useQuery(
    'verificationRequests',
    () => studentAPI.getVerificationRequests().then(res => res.data.data)
  );

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Verification Requests</h1>
        <p className="page-subtitle">
          Track who has verified your credentials
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FiEye className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {requests?.total || 0}
              </p>
              <p className="text-sm text-gray-500">Total Verifications</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <FiUser className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {requests?.uniqueVerifiers || 0}
              </p>
              <p className="text-sm text-gray-500">Unique Verifiers</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <FiCalendar className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {requests?.thisMonth || 0}
              </p>
              <p className="text-sm text-gray-500">This Month</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Requests Table */}
      <Card padding={false}>
        {requests?.items?.length > 0 ? (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.Head>Credential</Table.Head>
                <Table.Head>Verifier</Table.Head>
                <Table.Head>Organization</Table.Head>
                <Table.Head>Purpose</Table.Head>
                <Table.Head>Date</Table.Head>
                <Table.Head>Status</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {requests.items.map((request) => (
                <Table.Row key={request.id}>
                  <Table.Cell>
                    <p className="font-medium text-gray-900">
                      {request.credentialTitle || 'Degree'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {request.verificationCode}
                    </p>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center gap-2">
                      {request.verifierType === 'anonymous' ? (
                        <FiGlobe className="w-4 h-4 text-gray-400" />
                      ) : (
                        <FiUser className="w-4 h-4 text-gray-400" />
                      )}
                      <span className="text-gray-900">
                        {request.verifierName || 'Anonymous'}
                      </span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    {request.organizationName || '-'}
                  </Table.Cell>
                  <Table.Cell>
                    <span className="text-sm text-gray-600">
                      {request.purpose || 'General verification'}
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    {format(new Date(request.verifiedAt), 'MMM d, yyyy')}
                    <p className="text-xs text-gray-400">
                      {format(new Date(request.verifiedAt), 'h:mm a')}
                    </p>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge 
                      status={request.result === 'valid' ? 'approved' : 'rejected'}
                      label={request.result === 'valid' ? 'Valid' : 'Invalid'}
                    />
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : (
          <Table.Empty
            icon={FiEye}
            title="No verification requests yet"
            description="When someone verifies your credentials, they will appear here"
          />
        )}
      </Card>

      {/* Info Card */}
      <Card className="mt-6 bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-2">About Verification Tracking</h3>
        <p className="text-sm text-blue-700">
          This page shows you who has verified your credentials. Anonymous verifications 
          are recorded but the verifier's identity is not disclosed. Registered verifiers 
          from organizations may provide their details for your records.
        </p>
      </Card>
    </div>
  );
};

export default StudentVerificationRequests;
