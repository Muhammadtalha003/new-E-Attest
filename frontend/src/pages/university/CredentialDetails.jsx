import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { format } from 'date-fns';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import { 
  FiArrowLeft,
  FiUser,
  FiBook,
  FiCalendar,
  FiHash,
  FiSend,
  FiCheckCircle,
  FiPrinter,
  FiShare2
} from 'react-icons/fi';
import { credentialsAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import { LoadingScreen } from '@components/ui/Spinner';
import Alert from '@components/ui/Alert';

const CredentialDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: credential, isLoading, error } = useQuery(
    ['credential', id],
    () => credentialsAPI.getById(id).then(res => res.data.data)
  );

  const submitMutation = useMutation(
    () => credentialsAPI.submit(id),
    {
      onSuccess: () => {
        toast.success('Credential submitted for HEC verification');
        queryClient.invalidateQueries(['credential', id]);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to submit credential');
      },
    }
  );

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

  const canSubmit = credential.status === 'pending_submission';
  const isApproved = credential.status === 'approved';

  return (
    <div>
      <div className="page-header">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-2"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to Credentials
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Credential Details</h1>
            <p className="page-subtitle">
              {credential.registrationNumber}
            </p>
          </div>
          <Badge status={credential.status} />
        </div>
      </div>

      {/* Status Alert */}
      {credential.status === 'rejected' && credential.rejectionReason && (
        <Alert type="error" title="Rejection Reason" className="mb-6">
          {credential.rejectionReason}
        </Alert>
      )}

      {credential.status === 'revoked' && credential.revocationReason && (
        <Alert type="warning" title="Revocation Reason" className="mb-6">
          {credential.revocationReason}
        </Alert>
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
                <p className="text-xs text-gray-500 uppercase">Major/Specialization</p>
                <p className="font-medium text-gray-900">{credential.major || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">CGPA</p>
                <p className="font-medium text-gray-900">{credential.cgpa}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Total Credit Hours</p>
                <p className="font-medium text-gray-900">{credential.totalCreditHours}</p>
              </div>
            </div>
          </Card>

          {/* Date Information */}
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
                    : 'Not submitted'
                  }
                </p>
              </div>
              {isApproved && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">Verified At</p>
                  <p className="font-medium text-gray-900">
                    {credential.verifiedAt 
                      ? format(new Date(credential.verifiedAt), 'PPP')
                      : 'N/A'
                    }
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Blockchain Information */}
          {isApproved && credential.blockchainTxId && (
            <Card>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FiHash className="w-5 h-5" />
                Blockchain Verification
              </h2>
              
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Document Hash</p>
                  <p className="font-mono text-xs text-gray-900 bg-gray-50 p-2 rounded break-all">
                    {credential.documentHash}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Blockchain Transaction ID</p>
                  <p className="font-mono text-xs text-gray-900 bg-gray-50 p-2 rounded break-all">
                    {credential.blockchainTxId}
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">Actions</h3>
            <div className="space-y-3">
              {canSubmit && (
                <Button 
                  className="w-full" 
                  icon={FiSend}
                  onClick={() => submitMutation.mutate()}
                  loading={submitMutation.isLoading}
                >
                  Submit for Verification
                </Button>
              )}
              
              {isApproved && (
                <>
                  <Button variant="outline" className="w-full" icon={FiPrinter}>
                    Print Certificate
                  </Button>
                  <Button variant="outline" className="w-full" icon={FiShare2}>
                    Share Link
                  </Button>
                </>
              )}
            </div>
          </Card>

          {/* QR Code */}
          {isApproved && credential.verificationCode && (
            <Card className="text-center">
              <h3 className="font-semibold text-gray-900 mb-4">Verification QR Code</h3>
              <div className="flex justify-center mb-4">
                <QRCodeSVG
                  value={`${window.location.origin}/verify/${credential.verificationCode}`}
                  size={160}
                  level="H"
                  includeMargin
                />
              </div>
              <p className="font-mono text-lg font-bold text-primary-600">
                {credential.verificationCode}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Scan or enter code to verify
              </p>
            </Card>
          )}

          {/* Status History */}
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">Status History</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <div>
                  <p className="text-sm font-medium">Created</p>
                  <p className="text-xs text-gray-500">
                    {format(new Date(credential.createdAt), 'PPP')}
                  </p>
                </div>
              </div>
              {credential.submittedAt && (
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <div>
                    <p className="text-sm font-medium">Submitted</p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(credential.submittedAt), 'PPP')}
                    </p>
                  </div>
                </div>
              )}
              {isApproved && credential.verifiedAt && (
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <div>
                    <p className="text-sm font-medium">Approved by HEC</p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(credential.verifiedAt), 'PPP')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CredentialDetails;
