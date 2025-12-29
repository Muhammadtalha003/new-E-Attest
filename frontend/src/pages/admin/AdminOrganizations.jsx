import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiBriefcase } from 'react-icons/fi';
import { adminAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import Modal from '@components/ui/Modal';
import Table from '@components/ui/Table';
import { LoadingScreen } from '@components/ui/Spinner';

const AdminOrganizations = () => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingOrg, setEditingOrg] = useState(null);
  const queryClient = useQueryClient();

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { data, isLoading, refetch } = useQuery(
    ['adminOrganizations', search, typeFilter],
    () => adminAPI.getOrganizations({ search, type: typeFilter }).then(res => res.data.data),
    { keepPreviousData: true }
  );

  const createMutation = useMutation(
    (data) => adminAPI.createOrganization(data),
    {
      onSuccess: () => {
        toast.success('Organization created successfully');
        queryClient.invalidateQueries('adminOrganizations');
        setShowCreateModal(false);
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create organization');
      },
    }
  );

  const updateMutation = useMutation(
    ({ id, data }) => adminAPI.updateOrganization(id, data),
    {
      onSuccess: () => {
        toast.success('Organization updated successfully');
        queryClient.invalidateQueries('adminOrganizations');
        setEditingOrg(null);
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update organization');
      },
    }
  );

  const deleteMutation = useMutation(
    (id) => adminAPI.deleteOrganization(id),
    {
      onSuccess: () => {
        toast.success('Organization deleted successfully');
        queryClient.invalidateQueries('adminOrganizations');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete organization');
      },
    }
  );

  const onCreateSubmit = (data) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data) => {
    updateMutation.mutate({ id: editingOrg.id, data });
  };

  const handleDelete = (org) => {
    if (window.confirm(`Are you sure you want to delete ${org.name}?`)) {
      deleteMutation.mutate(org.id);
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  const typeOptions = [
    { value: '', label: 'All Types' },
    { value: 'university', label: 'University' },
    { value: 'hec', label: 'HEC' },
    { value: 'government', label: 'Government' },
    { value: 'corporate', label: 'Corporate' },
  ];

  return (
    <div>
      <div className="page-header flex justify-between items-start">
        <div>
          <h1 className="page-title">Organizations</h1>
          <p className="page-subtitle">Manage registered organizations</p>
        </div>
        <Button icon={FiPlus} onClick={() => setShowCreateModal(true)}>
          Add Organization
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Search by name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1"
          />
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={typeOptions}
            className="sm:w-48"
          />
          <Button onClick={() => refetch()} icon={FiSearch}>
            Search
          </Button>
        </div>
      </Card>

      {/* Organizations Table */}
      <Card padding={false}>
        {data?.organizations?.length > 0 ? (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.Head>Organization</Table.Head>
                <Table.Head>Code</Table.Head>
                <Table.Head>Type</Table.Head>
                <Table.Head>Users</Table.Head>
                <Table.Head>Status</Table.Head>
                <Table.Head>Created</Table.Head>
                <Table.Head className="text-right">Actions</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {data.organizations.map((org) => (
                <Table.Row key={org.id}>
                  <Table.Cell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <FiBriefcase className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{org.name}</p>
                        <p className="text-sm text-gray-500">{org.email}</p>
                      </div>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <code className="px-2 py-1 bg-gray-100 rounded text-sm">
                      {org.code}
                    </code>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant="primary" label={org.type} />
                  </Table.Cell>
                  <Table.Cell>
                    {org.userCount || 0}
                  </Table.Cell>
                  <Table.Cell>
                    <Badge 
                      status={org.status === 'active' ? 'approved' : 'revoked'}
                      label={org.status === 'active' ? 'Active' : 'Inactive'}
                    />
                  </Table.Cell>
                  <Table.Cell>
                    {format(new Date(org.createdAt), 'MMM d, yyyy')}
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setEditingOrg(org)}
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDelete(org)}
                      >
                        <FiTrash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        ) : (
          <Table.Empty
            icon={FiBriefcase}
            title="No organizations found"
            description="No organizations match your search criteria"
          />
        )}
      </Card>

      {/* Create Organization Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          reset();
        }}
        title="Create New Organization"
        size="lg"
      >
        <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-4">
          <Input
            label="Organization Name"
            {...register('name', { required: 'Required' })}
            error={errors.name?.message}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Organization Code"
              {...register('code', { required: 'Required' })}
              error={errors.code?.message}
              placeholder="e.g., NUST, FAST, etc."
            />
            <Select
              label="Type"
              {...register('type', { required: 'Required' })}
              options={typeOptions.filter(t => t.value)}
              error={errors.type?.message}
            />
          </div>
          <Input
            label="Email"
            type="email"
            {...register('email', { required: 'Required' })}
            error={errors.email?.message}
          />
          <Input
            label="Address"
            {...register('address')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="City"
              {...register('city')}
            />
            <Input
              label="Country"
              {...register('country')}
              defaultValue="Pakistan"
            />
          </div>
          <Input
            label="Website"
            type="url"
            {...register('website')}
            placeholder="https://"
          />
          
          <div className="flex justify-end gap-3 mt-6">
            <Button 
              type="button" 
              variant="secondary"
              onClick={() => {
                setShowCreateModal(false);
                reset();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={createMutation.isLoading}>
              Create Organization
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Organization Modal */}
      <Modal
        isOpen={!!editingOrg}
        onClose={() => {
          setEditingOrg(null);
          reset();
        }}
        title="Edit Organization"
        size="lg"
      >
        {editingOrg && (
          <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4">
            <Input
              label="Organization Name"
              defaultValue={editingOrg.name}
              {...register('name', { required: 'Required' })}
              error={errors.name?.message}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Organization Code"
                defaultValue={editingOrg.code}
                {...register('code', { required: 'Required' })}
                error={errors.code?.message}
              />
              <Select
                label="Type"
                defaultValue={editingOrg.type}
                {...register('type', { required: 'Required' })}
                options={typeOptions.filter(t => t.value)}
                error={errors.type?.message}
              />
            </div>
            <Input
              label="Email"
              type="email"
              defaultValue={editingOrg.email}
              {...register('email', { required: 'Required' })}
              error={errors.email?.message}
            />
            <Input
              label="Address"
              defaultValue={editingOrg.address}
              {...register('address')}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="City"
                defaultValue={editingOrg.city}
                {...register('city')}
              />
              <Input
                label="Country"
                defaultValue={editingOrg.country}
                {...register('country')}
              />
            </div>
            <Input
              label="Website"
              type="url"
              defaultValue={editingOrg.website}
              {...register('website')}
            />
            <Select
              label="Status"
              defaultValue={editingOrg.status}
              {...register('status')}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
            />
            
            <div className="flex justify-end gap-3 mt-6">
              <Button 
                type="button" 
                variant="secondary"
                onClick={() => {
                  setEditingOrg(null);
                  reset();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" loading={updateMutation.isLoading}>
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default AdminOrganizations;
