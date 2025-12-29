import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from 'react-query';
import toast from 'react-hot-toast';
import { 
  FiSearch, 
  FiUser, 
  FiBook, 
  FiCalendar,
  FiSave,
  FiArrowLeft,
  FiCheckCircle
} from 'react-icons/fi';
import { credentialsAPI } from '@services/api';
import Card from '@components/ui/Card';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Select from '@components/ui/Select';
import Alert from '@components/ui/Alert';

const NewCredential = () => {
  const navigate = useNavigate();
  const [studentData, setStudentData] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  
  const { 
    register, 
    handleSubmit, 
    setValue,
    watch,
    formState: { errors, isSubmitting } 
  } = useForm();

  const registrationNumber = watch('registrationNumber');

  // Search student from ERP
  const handleSearchStudent = async () => {
    if (!registrationNumber) {
      setSearchError('Please enter a registration number');
      return;
    }

    setSearchLoading(true);
    setSearchError('');
    
    try {
      const response = await credentialsAPI.searchStudent(registrationNumber);
      const student = response.data.data;
      
      setStudentData(student);
      
      // Auto-fill form with ERP data
      setValue('studentName', `${student.firstName} ${student.lastName}`);
      setValue('fatherName', student.fatherName || '');
      setValue('cnic', student.cnic || '');
      setValue('program', student.program || '');
      setValue('degreeTitle', student.degreeTitle || '');
      setValue('enrollmentDate', student.enrollmentDate?.split('T')[0] || '');
      setValue('graduationDate', student.graduationDate?.split('T')[0] || '');
      setValue('cgpa', student.cgpa?.toString() || '');
      setValue('totalCreditHours', student.totalCreditHours?.toString() || '');
      
      toast.success('Student data loaded from ERP');
    } catch (err) {
      setSearchError(err.response?.data?.message || 'Student not found in ERP');
      setStudentData(null);
    } finally {
      setSearchLoading(false);
    }
  };

  // Create credential mutation
  const createMutation = useMutation(
    (data) => credentialsAPI.create(data),
    {
      onSuccess: (response) => {
        toast.success('Credential created successfully');
        navigate(`/university/credentials/${response.data.data.id}`);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create credential');
      },
    }
  );

  const onSubmit = (data) => {
    createMutation.mutate({
      ...data,
      erpStudentId: studentData?.id,
    });
  };

  const degreeOptions = [
    { value: 'BS', label: 'Bachelor of Science' },
    { value: 'BA', label: 'Bachelor of Arts' },
    { value: 'MS', label: 'Master of Science' },
    { value: 'MA', label: 'Master of Arts' },
    { value: 'PhD', label: 'Doctor of Philosophy' },
    { value: 'MPhil', label: 'Master of Philosophy' },
    { value: 'BE', label: 'Bachelor of Engineering' },
    { value: 'ME', label: 'Master of Engineering' },
    { value: 'MBA', label: 'Master of Business Administration' },
    { value: 'MBBS', label: 'Bachelor of Medicine' },
    { value: 'LLB', label: 'Bachelor of Laws' },
  ];

  return (
    <div>
      <div className="page-header">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-2"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back
        </button>
        <h1 className="page-title">Create New Credential</h1>
        <p className="page-subtitle">
          Search student in ERP system and create credential for attestation
        </p>
      </div>

      {/* ERP Search */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FiSearch className="w-5 h-5" />
          Search Student in ERP
        </h2>
        
        <div className="flex gap-4">
          <Input
            placeholder="Enter registration number (e.g., 2020-BSCS-001)"
            {...register('registrationNumber', { required: 'Registration number is required' })}
            error={errors.registrationNumber?.message}
            className="flex-1"
          />
          <Button 
            type="button" 
            onClick={handleSearchStudent}
            loading={searchLoading}
            icon={FiSearch}
          >
            Search ERP
          </Button>
        </div>

        {searchError && (
          <Alert type="error" className="mt-4">
            {searchError}
          </Alert>
        )}

        {studentData && (
          <Alert type="success" className="mt-4" icon={FiCheckCircle}>
            Student found: <strong>{studentData.firstName} {studentData.lastName}</strong> - 
            {studentData.program} ({studentData.status})
          </Alert>
        )}
      </Card>

      {/* Credential Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Student Information */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiUser className="w-5 h-5" />
              Student Information
            </h2>
            
            <div className="space-y-4">
              <Input
                label="Full Name"
                {...register('studentName', { required: 'Student name is required' })}
                error={errors.studentName?.message}
                disabled={!!studentData}
              />
              
              <Input
                label="Father's Name"
                {...register('fatherName', { required: "Father's name is required" })}
                error={errors.fatherName?.message}
                disabled={!!studentData}
              />
              
              <Input
                label="CNIC"
                placeholder="12345-1234567-1"
                {...register('cnic', { 
                  required: 'CNIC is required',
                  pattern: {
                    value: /^\d{5}-\d{7}-\d$/,
                    message: 'Invalid CNIC format',
                  }
                })}
                error={errors.cnic?.message}
              />
            </div>
          </Card>

          {/* Academic Information */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiBook className="w-5 h-5" />
              Academic Information
            </h2>
            
            <div className="space-y-4">
              <Select
                label="Degree Type"
                {...register('degreeTitle', { required: 'Degree type is required' })}
                options={degreeOptions}
                error={errors.degreeTitle?.message}
              />
              
              <Input
                label="Program"
                placeholder="e.g., Computer Science"
                {...register('program', { required: 'Program is required' })}
                error={errors.program?.message}
                disabled={!!studentData}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="CGPA"
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  {...register('cgpa', { 
                    required: 'CGPA is required',
                    min: { value: 0, message: 'Invalid CGPA' },
                    max: { value: 4, message: 'Invalid CGPA' },
                  })}
                  error={errors.cgpa?.message}
                  disabled={!!studentData}
                />
                
                <Input
                  label="Credit Hours"
                  type="number"
                  {...register('totalCreditHours', { 
                    required: 'Credit hours required',
                    min: { value: 1, message: 'Invalid value' },
                  })}
                  error={errors.totalCreditHours?.message}
                  disabled={!!studentData}
                />
              </div>
            </div>
          </Card>

          {/* Date Information */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiCalendar className="w-5 h-5" />
              Date Information
            </h2>
            
            <div className="space-y-4">
              <Input
                label="Enrollment Date"
                type="date"
                {...register('enrollmentDate', { required: 'Enrollment date is required' })}
                error={errors.enrollmentDate?.message}
                disabled={!!studentData}
              />
              
              <Input
                label="Graduation Date"
                type="date"
                {...register('graduationDate', { required: 'Graduation date is required' })}
                error={errors.graduationDate?.message}
                disabled={!!studentData}
              />
            </div>
          </Card>

          {/* Additional Information */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Additional Information
            </h2>
            
            <div className="space-y-4">
              <Input
                label="Major/Specialization"
                placeholder="e.g., Software Engineering"
                {...register('major')}
              />
              
              <div>
                <label className="label">Remarks (Optional)</label>
                <textarea
                  className="input min-h-[100px]"
                  placeholder="Any additional notes..."
                  {...register('remarks')}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4 mt-6">
          <Button 
            type="button" 
            variant="secondary"
            onClick={() => navigate(-1)}
          >
            Cancel
          </Button>
          <Button 
            type="submit"
            loading={createMutation.isLoading}
            icon={FiSave}
          >
            Create Credential
          </Button>
        </div>
      </form>
    </div>
  );
};

export default NewCredential;
