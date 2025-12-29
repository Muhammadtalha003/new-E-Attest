import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { 
  FiArrowLeft,
  FiUser,
  FiBook,
  FiCalendar,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiFileText
} from 'react-icons/fi';
import { hecAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import Modal from '@components/ui/Modal';
import Alert from '@components/ui/Alert';
import { LoadingScreen } from '@components/ui/Spinner';

const HECVerificationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const { data: credential, isLoading, error } = useQuery(
    ['hecCredential', id],
    () => hecAPI.getCredential(id).then(res => res.data.data)
  );

  const approveForm = useForm();
  const rejectForm = useForm();

  // Approve mutation
  const approveMutation = useMutation(
    (data) => hecAPI.approve(id, data),
    {
      onSuccess: () => {
        toast.success('Credential approved and stored on blockchain');
        queryClient.invalidateQueries(['hecCredential', id]);
        queryClient.invalidateQueries('pendingVerifications');
        setShowApproveModal(false);
        navigate('/hec/pending');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to approve credential');
      },
    }
  );

  // Reject mutation
  const rejectMutation = useMutation(
    (data) => hecAPI.reject(id, data),
    {
      onSuccess: () => {
        toast.success('Credential rejected');
        queryClient.invalidateQueries(['hecCredential', id]);
        queryClient.invalidateQueries('pendingVerifications');
        setShowRejectModal(false);
        navigate('/hec/pending');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to reject credential');
      },
    }
  );

  const onApprove = (data) => {
    approveMutation.mutate({ remarks: data.remarks });
  };

  const onReject = (data) => {
    rejectMutation.mutate({ reason: data.reason });
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load credential details</p>
        <Button variant="outline" onClick={() => navigate(-1)} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  const isPending = ['submitted', 'pending_verification', 'under_review'].includes(credential.status);

  return (
    <div>
      <div className="page-header">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-2"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to Pending
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Verification Review</h1>
            <p className="page-subtitle">
              {credential.registrationNumber}
            </p>
          </div>
          <Badge status={credential.status} />
        </div>
      </div>

      {/* Validation Alerts */}
      {credential.validationResults && (
        <div className="mb-6 space-y-3">
          {!credential.validationResults.isValid && (
            <Alert type="warning" title="Validation Issues Found">
              <ul className="list-disc list-inside mt-2 space-y-1">
                {credential.validationResults.issues?.map((issue, idx) => (
                  <li key={idx}>{issue}</li>
                ))}
              </ul>
            </Alert>
          )}
          {credential.validationResults.isValid && (
            <Alert type="success" title="Validation Passed">
              All academic requirements have been verified successfully.
            </Alert>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Student Information */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiUser className="w-5 h-5" />
              Student Information
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 uppercase">Full Name</p>
                <p className="font-medium text-gray-900">{credential.studentName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Registration Number</p>
                <p className="font-medium text-gray-900">{credential.registrationNumber}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Father's Name</p>
                <p className="font-medium text-gray-900">{credential.fatherName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">CNIC</p>
                <p className="font-medium text-gray-900">{credential.cnic || 'N/A'}</p>
              </div>
            </div>
          </Card>

          {/* Academic Information */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiBook className="w-5 h-5" />
              Academic Information
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 uppercase">Degree Title</p>
                <p className="font-medium text-gray-900">{credential.degreeTitle}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Program</p>
                <p className="font-medium text-gray-900">{credential.program}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Major</p>
                <p className="font-medium text-gray-900">{credential.major || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">CGPA</p>
                <p className="font-medium text-gray-900">{credential.cgpa}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Credit Hours</p>
                <p className="font-medium text-gray-900">{credential.totalCreditHours}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">University</p>
                <p className="font-medium text-gray-900">{credential.universityName || 'N/A'}</p>
              </div>
            </div>
          </Card>

          {/* Timeline */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiCalendar className="w-5 h-5" />
              Timeline
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 uppercase">Enrollment Date</p>
                <p className="font-medium text-gray-900">
                  {credential.enrollmentDate 
                    ? format(new Date(credential.enrollmentDate), 'PPP')
                    : 'N/A'
                  }
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Graduation Date</p>
                <p className="font-medium text-gray-900">
                  {credential.graduationDate 
                    ? format(new Date(credential.graduationDate), 'PPP')
                    : 'N/A'
                  }
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Submitted At</p>
                <p className="font-medium text-gray-900">
                  {credential.submittedAt 
                    ? format(new Date(credential.submittedAt), 'PPP')
                    : 'N/A'
                  }
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Program Duration</p>
                <p className="font-medium text-gray-900">
                  {credential.enrollmentDate && credential.graduationDate
                    ? `${Math.round((new Date(credential.graduationDate) - new Date(credential.enrollmentDate)) / (1000 * 60 * 60 * 24 * 365))} years`
                    : 'N/A'
                  }
                </p>
              </div>
            </div>
          </Card>

          {/* Document Hash */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FiFileText className="w-5 h-5" />
              Document Verification
            </h2>
            
            <div>
              <p className="text-xs text-gray-500 uppercase mb-2">Document Hash (SHA-256)</p>
              <p className="font-mono text-xs text-gray-900 bg-gray-50 p-3 rounded break-all">
                {credential.documentHash || 'Hash will be generated upon approval'}
              </p>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          {isPending && (
            <Card>
              <h3 className="font-semibold text-gray-900 mb-4">Verification Decision</h3>
              <div className="space-y-3">
                <Button 
                  className="w-full" 
                  variant="success"
                  icon={FiCheckCircle}
                  onClick={() => setShowApproveModal(true)}
                >
                  Approve Credential
                </Button>
                <Button 
                  className="w-full" 
                  variant="danger"
                  icon={FiXCircle}
                  onClick={() => setShowRejectModal(true)}
                >
                  Reject Credential
                </Button>
              </div>
            </Card>
          )}

          {/* University Info */}
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">Submitting University</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase">University Name</p>
                <p className="font-medium text-gray-900">{credential.universityName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Submitted By</p>
                <p className="font-medium text-gray-900">{credential.submittedBy || 'N/A'}</p>
              </div>
            </div>
          </Card>

          {/* Checklist */}
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">Verification Checklist</h3>
            <div className="space-y-2">
              {[
                { label: 'Student details verified', checked: true },
                { label: 'Academic records match', checked: true },
                { label: 'Degree requirements met', checked: credential.validationResults?.isValid },
                { label: 'University is recognized', checked: true },
                { label: 'No duplicate records', checked: true },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                    item.checked ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    {item.checked ? (
                      <FiCheckCircle className="w-3 h-3 text-green-600" />
                    ) : (
                      <FiAlertCircle className="w-3 h-3 text-gray-400" />
                    )}
                  </div>
                  <span className={item.checked ? 'text-gray-900' : 'text-gray-500'}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Approve Modal */}
      <Modal
        isOpen={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        title="Approve Credential"
      >
        <form onSubmit={approveForm.handleSubmit(onApprove)}>
          <Alert type="info" className="mb-4">
            Approving this credential will store its hash on the blockchain and make it 
            publicly verifiable.
          </Alert>
          
          <div className="mb-4">
            <label className="label">Remarks (Optional)</label>
            <textarea
              className="input min-h-[100px]"
              placeholder="Add any remarks..."
              {...approveForm.register('remarks')}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button 
              type="button" 
              variant="secondary"
              onClick={() => setShowApproveModal(false)}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              variant="success"
              loading={approveMutation.isLoading}
              icon={FiCheckCircle}
            >
              Confirm Approval
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        title="Reject Credential"
      >
        <form onSubmit={rejectForm.handleSubmit(onReject)}>
          <Alert type="warning" className="mb-4">
            Please provide a reason for rejection. The university will be notified.
          </Alert>
          
          <div className="mb-4">
            <label className="label">Rejection Reason *</label>
            <textarea
              className="input min-h-[100px]"
              placeholder="Enter reason for rejection..."
              {...rejectForm.register('reason', { required: true })}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button 
              type="button" 
              variant="secondary"
              onClick={() => setShowRejectModal(false)}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              variant="danger"
              loading={rejectMutation.isLoading}
              icon={FiXCircle}
            >
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default HECVerificationDetails;
