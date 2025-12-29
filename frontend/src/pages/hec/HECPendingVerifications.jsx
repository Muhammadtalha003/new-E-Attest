import { useState } from 'react';
import { useQuery } from 'react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { FiSearch, FiEye, FiClock, FiBriefcase } from 'react-icons/fi';
import { hecAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import Table from '@components/ui/Table';
import { LoadingScreen } from '@components/ui/Spinner';

const HECPendingVerifications = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [universityFilter, setUniversityFilter] = useState(searchParams.get('university') || '');

  const { data, isLoading, refetch } = useQuery(
    ['pendingVerifications', search, universityFilter],
    () => hecAPI.getPending({ 
      search, 
      university: universityFilter,
      limit: 50 
    }).then(res => res.data.data),
    { keepPreviousData: true }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ search, university: universityFilter });
    refetch();
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  // Mock universities list - would come from API
  const universityOptions = [
    { value: '', label: 'All Universities' },
    { value: 'pucit', label: 'PUCIT, Lahore' },
    { value: 'uet', label: 'UET Lahore' },
    { value: 'lums', label: 'LUMS' },
    { value: 'nust', label: 'NUST Islamabad' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Pending Verifications</h1>
        <p className="page-subtitle">
          Review and verify credential attestation requests
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search by student name, registration number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            value={universityFilter}
            onChange={(e) => setUniversityFilter(e.target.value)}
            options={universityOptions}
            className="sm:w-56"
          />
          <Button type="submit" icon={FiSearch}>
            Search
          </Button>
        </form>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="bg-yellow-50 border-yellow-200">
          <div className="flex items-center gap-3">
            <FiClock className="w-8 h-8 text-yellow-600" />
            <div>
              <p className="text-sm text-yellow-700">Total Pending</p>
              <p className="text-2xl font-bold text-yellow-900">
                {data?.total || 0}
              </p>
            </div>
          </div>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <div className="flex items-center gap-3">
            <FiBriefcase className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-sm text-blue-700">Universities</p>
              <p className="text-2xl font-bold text-blue-900">
                {data?.universityCount || 0}
              </p>
            </div>
          </div>
        </Card>
        <Card className="bg-gray-50 border-gray-200">
          <div className="flex items-center gap-3">
            <FiClock className="w-8 h-8 text-gray-600" />
            <div>
              <p className="text-sm text-gray-700">Oldest Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {data?.oldestDays || 0} days
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Pending Table */}
      <Card padding={false}>
        {data?.credentials?.length > 0 ? (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.Head>Student</Table.Head>
                <Table.Head>University</Table.Head>
                <Table.Head>Degree</Table.Head>
                <Table.Head>Submitted</Table.Head>
                <Table.Head>Status</Table.Head>
                <Table.Head className="text-right">Action</Table.Head>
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
                    <p className="text-gray-900">
                      {credential.universityName || 'N/A'}
                    </p>
                  </Table.Cell>
                  <Table.Cell>
                    <p className="text-gray-900">{credential.degreeTitle}</p>
                    <p className="text-sm text-gray-500">{credential.program}</p>
                  </Table.Cell>
                  <Table.Cell>
                    <p className="text-gray-900">
                      {format(new Date(credential.submittedAt), 'MMM d, yyyy')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {Math.floor((Date.now() - new Date(credential.submittedAt)) / (1000 * 60 * 60 * 24))} days ago
                    </p>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge status={credential.status} />
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    <Link to={`/hec/pending/${credential.id}`}>
                      <Button variant="primary" size="sm" icon={FiEye}>
                        Review
                      </Button>
                    </Link>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : (
          <Table.Empty
            icon={FiClock}
            title="No pending verifications"
            description="All credentials have been processed"
          />
        )}
      </Card>
    </div>
  );
};

export default HECPendingVerifications;
