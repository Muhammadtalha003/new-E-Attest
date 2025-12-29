import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiUsers } from 'react-icons/fi';
import { adminAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import Modal from '@components/ui/Modal';
import Table from '@components/ui/Table';
import { LoadingScreen } from '@components/ui/Spinner';

const AdminUsers = () => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const queryClient = useQueryClient();

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { data, isLoading, refetch } = useQuery(
    ['adminUsers', search, roleFilter],
    () => adminAPI.getUsers({ search, role: roleFilter }).then(res => res.data.data),
    { keepPreviousData: true }
  );

  const createMutation = useMutation(
    (data) => adminAPI.createUser(data),
    {
      onSuccess: () => {
        toast.success('User created successfully');
        queryClient.invalidateQueries('adminUsers');
        setShowCreateModal(false);
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create user');
      },
    }
  );

  const updateMutation = useMutation(
    ({ id, data }) => adminAPI.updateUser(id, data),
    {
      onSuccess: () => {
        toast.success('User updated successfully');
        queryClient.invalidateQueries('adminUsers');
        setEditingUser(null);
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update user');
      },
    }
  );

  const deleteMutation = useMutation(
    (id) => adminAPI.deleteUser(id),
    {
      onSuccess: () => {
        toast.success('User deleted successfully');
        queryClient.invalidateQueries('adminUsers');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete user');
      },
    }
  );

  const onCreateSubmit = (data) => {
    createMutation.mutate(data);
  };

  const onEditSubmit = (data) => {
    updateMutation.mutate({ id: editingUser.id, data });
  };

  const handleDelete = (user) => {
    if (window.confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}?`)) {
      deleteMutation.mutate(user.id);
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  const roleOptions = [
    { value: '', label: 'All Roles' },
    { value: 'super_admin', label: 'Super Admin' },
    { value: 'university_admin', label: 'University Admin' },
    { value: 'hec_verifier', label: 'HEC Verifier' },
    { value: 'student', label: 'Student' },
  ];

  const getRoleLabel = (role) => {
    const labels = {
      super_admin: 'Super Admin',
      university_admin: 'University Admin',
      hec_verifier: 'HEC Verifier',
      student: 'Student',
    };
    return labels[role] || role;
  };

  return (
    <div>
      <div className="page-header flex justify-between items-start">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Manage system users</p>
        </div>
        <Button icon={FiPlus} onClick={() => setShowCreateModal(true)}>
          Add User
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1"
          />
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={roleOptions}
            className="sm:w-48"
          />
          <Button onClick={() => refetch()} icon={FiSearch}>
            Search
          </Button>
        </div>
      </Card>

      {/* Users Table */}
      <Card padding={false}>
        {data?.users?.length > 0 ? (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.Head>User</Table.Head>
                <Table.Head>Role</Table.Head>
                <Table.Head>Organization</Table.Head>
                <Table.Head>Status</Table.Head>
                <Table.Head>Created</Table.Head>
                <Table.Head className="text-right">Actions</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {data.users.map((user) => (
                <Table.Row key={user.id}>
                  <Table.Cell>
                    <div>
                      <p className="font-medium text-gray-900">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant="primary" label={getRoleLabel(user.role)} />
                  </Table.Cell>
                  <Table.Cell>
                    {user.organizationName || '-'}
                  </Table.Cell>
                  <Table.Cell>
                    <Badge 
                      status={user.status === 'active' ? 'approved' : 'revoked'}
                      label={user.status === 'active' ? 'Active' : 'Inactive'}
                    />
                  </Table.Cell>
                  <Table.Cell>
                    {format(new Date(user.createdAt), 'MMM d, yyyy')}
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setEditingUser(user)}
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDelete(user)}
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
            icon={FiUsers}
            title="No users found"
            description="No users match your search criteria"
          />
        )}
      </Card>

      {/* Create User Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          reset();
        }}
        title="Create New User"
      >
        <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              {...register('firstName', { required: 'Required' })}
              error={errors.firstName?.message}
            />
            <Input
              label="Last Name"
              {...register('lastName', { required: 'Required' })}
              error={errors.lastName?.message}
            />
          </div>
          <Input
            label="Email"
            type="email"
            {...register('email', { required: 'Required' })}
            error={errors.email?.message}
          />
          <Input
            label="Password"
            type="password"
            {...register('password', { required: 'Required', minLength: 8 })}
            error={errors.password?.message}
          />
          <Select
            label="Role"
            {...register('role', { required: 'Required' })}
            options={roleOptions.filter(r => r.value)}
            error={errors.role?.message}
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
              Create User
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={!!editingUser}
        onClose={() => {
          setEditingUser(null);
          reset();
        }}
        title="Edit User"
      >
        {editingUser && (
          <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name"
                defaultValue={editingUser.firstName}
                {...register('firstName', { required: 'Required' })}
                error={errors.firstName?.message}
              />
              <Input
                label="Last Name"
                defaultValue={editingUser.lastName}
                {...register('lastName', { required: 'Required' })}
                error={errors.lastName?.message}
              />
            </div>
            <Input
              label="Email"
              type="email"
              defaultValue={editingUser.email}
              {...register('email', { required: 'Required' })}
              error={errors.email?.message}
            />
            <Select
              label="Role"
              defaultValue={editingUser.role}
              {...register('role', { required: 'Required' })}
              options={roleOptions.filter(r => r.value)}
              error={errors.role?.message}
            />
            <Select
              label="Status"
              defaultValue={editingUser.status}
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
                  setEditingUser(null);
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

export default AdminUsers;
