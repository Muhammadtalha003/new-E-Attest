import { useState } from 'react';
import { useQuery } from 'react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { 
  FiSearch, 
  FiFilter, 
  FiPlus, 
  FiEye,
  FiFileText
} from 'react-icons/fi';
import { credentialsAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import Table from '@components/ui/Table';
import { LoadingScreen } from '@components/ui/Spinner';

const UniversityCredentials = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  
  const { data, isLoading, refetch } = useQuery(
    ['universityCredentials', search, statusFilter],
    () => credentialsAPI.getAll({ 
      search, 
      status: statusFilter,
      limit: 20 
    }).then(res => res.data.data),
    { keepPreviousData: true }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ search, status: statusFilter });
    refetch();
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'pending_submission', label: 'Pending Submission' },
    { value: 'submitted', label: 'Submitted' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'revoked', label: 'Revoked' },
  ];

  return (
    <div>
      <div className="page-header flex justify-between items-start">
        <div>
          <h1 className="page-title">Credentials</h1>
          <p className="page-subtitle">
            Manage degree credentials submitted for attestation
          </p>
        </div>
        <Link to="/university/credentials/new">
          <Button icon={FiPlus}>New Credential</Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search by name, registration number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={statusOptions}
            className="sm:w-48"
          />
          <Button type="submit" icon={FiSearch}>
            Search
          </Button>
        </form>
      </Card>

      {/* Credentials Table */}
      <Card padding={false}>
        {data?.credentials?.length > 0 ? (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.Head>Student</Table.Head>
                <Table.Head>Degree</Table.Head>
                <Table.Head>Status</Table.Head>
                <Table.Head>Submitted</Table.Head>
                <Table.Head className="text-right">Actions</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {data.credentials.map((credential) => (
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
                    <p className="text-sm text-gray-500">{credential.program}</p>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge status={credential.status} />
                  </Table.Cell>
                  <Table.Cell>
                    {credential.submittedAt 
                      ? format(new Date(credential.submittedAt), 'MMM d, yyyy')
                      : '-'
                    }
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    <Link to={`/university/credentials/${credential.id}`}>
                      <Button variant="ghost" size="sm" icon={FiEye}>
                        View
                      </Button>
                    </Link>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : (
          <Table.Empty
            icon={FiFileText}
            title="No credentials found"
            description="No credentials match your search criteria"
            action={
              <Link to="/university/credentials/new">
                <Button icon={FiPlus}>Create Credential</Button>
              </Link>
            }
          />
        )}
      </Card>

      {/* Pagination Info */}
      {data?.total > 0 && (
        <div className="mt-4 text-sm text-gray-500 text-center">
          Showing {data.credentials.length} of {data.total} credentials
        </div>
      )}
    </div>
  );
};

export default UniversityCredentials;
