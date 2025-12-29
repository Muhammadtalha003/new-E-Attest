import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiSearch, FiUsers, FiUser, FiBook, FiCalendar } from 'react-icons/fi';
import { credentialsAPI } from '@services/api';
import Card from '@components/ui/Card';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Badge from '@components/ui/Badge';
import Alert from '@components/ui/Alert';

const UniversityStudents = () => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSearch = async (data) => {
    setLoading(true);
    setError('');
    setStudent(null);

    try {
      const response = await credentialsAPI.searchStudent(data.registrationNumber);
      setStudent(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Student not found');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Search Students</h1>
        <p className="page-subtitle">
          Search students from the University ERP database
        </p>
      </div>

      {/* Search Form */}
      <Card className="mb-6">
        <form onSubmit={handleSubmit(onSearch)} className="flex gap-4">
          <Input
            placeholder="Enter registration number (e.g., 2020-BSCS-001)"
            {...register('registrationNumber', { 
              required: 'Registration number is required' 
            })}
            error={errors.registrationNumber?.message}
            className="flex-1"
          />
          <Button type="submit" loading={loading} icon={FiSearch}>
            Search
          </Button>
        </form>
      </Card>

      {error && (
        <Alert type="error" className="mb-6">
          {error}
        </Alert>
      )}

      {/* Student Details */}
      {student && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiUser className="w-5 h-5" />
              Personal Information
            </h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase">First Name</p>
                  <p className="font-medium text-gray-900">{student.firstName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Last Name</p>
                  <p className="font-medium text-gray-900">{student.lastName}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Father's Name</p>
                <p className="font-medium text-gray-900">{student.fatherName || 'N/A'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase">CNIC</p>
                  <p className="font-medium text-gray-900">{student.cnic || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Registration Number</p>
                  <p className="font-medium text-gray-900">{student.registrationNumber}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Email</p>
                <p className="font-medium text-gray-900">{student.email || 'N/A'}</p>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiBook className="w-5 h-5" />
              Academic Information
            </h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Status</span>
                <Badge 
                  status={student.status}
                  variant={student.status === 'graduated' ? 'success' : 'primary'}
                />
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Program</p>
                <p className="font-medium text-gray-900">{student.program}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Degree Title</p>
                <p className="font-medium text-gray-900">{student.degreeTitle}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase">CGPA</p>
                  <p className="font-medium text-gray-900">{student.cgpa || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Credit Hours</p>
                  <p className="font-medium text-gray-900">{student.totalCreditHours || 'N/A'}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiCalendar className="w-5 h-5" />
              Timeline
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-gray-500 uppercase">Enrollment Date</p>
                <p className="font-medium text-gray-900">{formatDate(student.enrollmentDate)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Expected Graduation</p>
                <p className="font-medium text-gray-900">{formatDate(student.expectedGraduationDate)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Actual Graduation</p>
                <p className="font-medium text-gray-900">{formatDate(student.graduationDate)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Batch</p>
                <p className="font-medium text-gray-900">{student.batch || 'N/A'}</p>
              </div>
            </div>
          </Card>

          {student.status === 'graduated' && (
            <Card className="lg:col-span-2 bg-green-50 border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-green-900">Eligible for Attestation</h3>
                  <p className="text-green-700 text-sm">
                    This student has graduated and is eligible for degree attestation.
                  </p>
                </div>
                <Button>
                  Create Credential
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Empty State */}
      {!student && !error && !loading && (
        <Card className="text-center py-12">
          <FiUsers className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Search Students</h3>
          <p className="text-gray-500">
            Enter a registration number to search for student records in the ERP database
          </p>
        </Card>
      )}
    </div>
  );
};

export default UniversityStudents;
