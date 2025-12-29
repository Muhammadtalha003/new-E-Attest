import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { 
  FiSearch, 
  FiAlertTriangle, 
  FiXCircle 
} from 'react-icons/fi';
import { hecAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Modal from '@components/ui/Modal';
import Alert from '@components/ui/Alert';
import Table from '@components/ui/Table';
import { LoadingScreen } from '@components/ui/Spinner';

const HECRevocations = () => {
  const [search, setSearch] = useState('');
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [selectedCredential, setSelectedCredential] = useState(null);
  const queryClient = useQueryClient();

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // Fetch approved credentials for revocation
  const { data: approvedCredentials, isLoading: approvedLoading } = useQuery(
    ['approvedCredentials', search],
    () => hecAPI.getAllCredentials({ 
      status: 'approved', 
      search,
      limit: 50 
    }).then(res => res.data.data),
    { keepPreviousData: true }
  );

  // Fetch revoked credentials
  const { data: revokedCredentials, isLoading: revokedLoading } = useQuery(
    'revokedCredentials',
    () => hecAPI.getRevocations({ limit: 20 }).then(res => res.data.data)
  );

  // Revoke mutation
  const revokeMutation = useMutation(
    (data) => hecAPI.revoke(selectedCredential.id, data),
    {
      onSuccess: () => {
        toast.success('Credential revoked successfully');
        queryClient.invalidateQueries('approvedCredentials');
        queryClient.invalidateQueries('revokedCredentials');
        setShowRevokeModal(false);
        setSelectedCredential(null);
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to revoke credential');
      },
    }
  );

  const onRevoke = (data) => {
    revokeMutation.mutate({ reason: data.reason });
  };

  const openRevokeModal = (credential) => {
    setSelectedCredential(credential);
    setShowRevokeModal(true);
  };

  if (approvedLoading || revokedLoading) {
    return <LoadingScreen />;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Revocation Management</h1>
        <p className="page-subtitle">
          Revoke approved credentials when necessary
        </p>
      </div>

      {/* Search Approved Credentials */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Revoke a Credential
        </h2>
        <form 
          onSubmit={(e) => {
            e.preventDefault();
          }} 
          className="flex gap-4"
        >
          <Input
            placeholder="Search approved credentials by name or registration number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" icon={FiSearch}>
            Search
          </Button>
        </form>

        {/* Search Results */}
        {search && approvedCredentials?.credentials?.length > 0 && (
          <div className="mt-4 space-y-3">
            {approvedCredentials.credentials.slice(0, 5).map((credential) => (
              <div 
                key={credential.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {credential.studentName}
                  </p>
                  <p className="text-sm text-gray-500">
                    {credential.registrationNumber} • {credential.degreeTitle}
                  </p>
                </div>
                <Button 
                  variant="danger" 
                  size="sm"
                  icon={FiXCircle}
                  onClick={() => openRevokeModal(credential)}
                >
                  Revoke
                </Button>
              </div>
            ))}
          </div>
        )}

        {search && approvedCredentials?.credentials?.length === 0 && (
          <Alert type="info" className="mt-4">
            No approved credentials found matching your search.
          </Alert>
        )}
      </Card>

      {/* Recent Revocations */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FiAlertTriangle className="w-5 h-5 text-red-500" />
          Recent Revocations
        </h2>

        {revokedCredentials?.credentials?.length > 0 ? (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.Head>Student</Table.Head>
                <Table.Head>Degree</Table.Head>
                <Table.Head>Revoked Date</Table.Head>
                <Table.Head>Reason</Table.Head>
                <Table.Head>Revoked By</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {revokedCredentials.credentials.map((credential) => (
                <Table.Row key={credential.id}>
                  <Table.Cell>
                    <div>
                      <p className="font-medium text-gray-900">
                        {credential.studentName}
                      </p>
                      <p className="text-sm text-gray-500">
                        {credential.registrationNumber}
                      </p>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <p className="text-gray-900">{credential.degreeTitle}</p>
                  </Table.Cell>
                  <Table.Cell>
                    {credential.revokedAt 
                      ? format(new Date(credential.revokedAt), 'MMM d, yyyy')
                      : 'N/A'
                    }
                  </Table.Cell>
                  <Table.Cell>
                    <p className="text-sm text-gray-700 max-w-xs truncate">
                      {credential.revocationReason || 'N/A'}
                    </p>
                  </Table.Cell>
                  <Table.Cell>
                    {credential.revokedByName || 'N/A'}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <FiAlertTriangle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>No revocations on record</p>
          </div>
        )}
      </Card>

      {/* Revoke Modal */}
      <Modal
        isOpen={showRevokeModal}
        onClose={() => {
          setShowRevokeModal(false);
          setSelectedCredential(null);
          reset();
        }}
        title="Revoke Credential"
      >
        {selectedCredential && (
          <form onSubmit={handleSubmit(onRevoke)}>
            <Alert type="error" className="mb-4">
              <strong>Warning:</strong> Revoking a credential is a serious action. 
              The credential will be marked as revoked on the blockchain and will 
              no longer pass verification.
            </Alert>

            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <p className="font-medium text-gray-900">{selectedCredential.studentName}</p>
              <p className="text-sm text-gray-500">
                {selectedCredential.registrationNumber} • {selectedCredential.degreeTitle}
              </p>
            </div>
            
            <div className="mb-4">
              <label className="label">Revocation Reason *</label>
              <textarea
                className="input min-h-[100px]"
                placeholder="Enter detailed reason for revocation..."
                {...register('reason', { 
                  required: 'Revocation reason is required',
                  minLength: { 
                    value: 20, 
                    message: 'Please provide a detailed reason (min 20 characters)' 
                  }
                })}
              />
              {errors.reason && (
                <p className="text-sm text-danger-600 mt-1">{errors.reason.message}</p>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <Button 
                type="button" 
                variant="secondary"
                onClick={() => {
                  setShowRevokeModal(false);
                  setSelectedCredential(null);
                  reset();
                }}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                variant="danger"
                loading={revokeMutation.isLoading}
                icon={FiXCircle}
              >
                Confirm Revocation
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default HECRevocations;
