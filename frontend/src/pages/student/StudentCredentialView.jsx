import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import { format } from 'date-fns';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import { 
  FiArrowLeft,
  FiUser,
  FiBook,
  FiCalendar,
  FiHash,
  FiShare2,
  FiDownload,
  FiPrinter,
  FiCopy,
  FiCheckCircle
} from 'react-icons/fi';
import { studentAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import Modal from '@components/ui/Modal';
import Input from '@components/ui/Input';
import { LoadingScreen } from '@components/ui/Spinner';
import Alert from '@components/ui/Alert';

const StudentCredentialView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareLink, setShareLink] = useState('');

  const { data: credential, isLoading, error } = useQuery(
    ['studentCredential', id],
    () => studentAPI.getCredential(id).then(res => res.data.data)
  );

  const shareMutation = useMutation(
    (data) => studentAPI.generateShareLink(id, data),
    {
      onSuccess: (response) => {
        setShareLink(response.data.data.shareUrl);
        toast.success('Share link generated!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to generate share link');
      },
    }
  );

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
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

  const isApproved = credential.status === 'approved';
  const verificationUrl = `${window.location.origin}/verify/${credential.verificationCode}`;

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
            <h1 className="page-title">{credential.degreeTitle}</h1>
            <p className="page-subtitle">{credential.program}</p>
          </div>
          <Badge status={credential.status} />
        </div>
      </div>

      {/* Status Messages */}
      {credential.status === 'rejected' && (
        <Alert type="error" title="Credential Rejected" className="mb-6">
          {credential.rejectionReason || 'Your credential was rejected. Please contact your university for more information.'}
        </Alert>
      )}

      {credential.status === 'revoked' && (
        <Alert type="warning" title="Credential Revoked" className="mb-6">
          {credential.revocationReason || 'This credential has been revoked.'}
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
                <p className="text-xs text-gray-500 uppercase">University</p>
                <p className="font-medium text-gray-900">{credential.universityName || 'N/A'}</p>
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
              {isApproved && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">Verified On</p>
                  <p className="font-medium text-green-600">
                    {credential.verifiedAt 
                      ? format(new Date(credential.verifiedAt), 'PPP')
                      : 'N/A'
                    }
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Blockchain Info */}
          {isApproved && credential.blockchainTxId && (
            <Card>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FiHash className="w-5 h-5" />
                Blockchain Verification
              </h2>
              
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase mb-2">Document Hash</p>
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-xs text-gray-900 bg-gray-50 p-2 rounded flex-1 break-all">
                      {credential.documentHash}
                    </p>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => copyToClipboard(credential.documentHash)}
                    >
                      <FiCopy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase mb-2">Transaction ID</p>
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-xs text-gray-900 bg-gray-50 p-2 rounded flex-1 break-all">
                      {credential.blockchainTxId}
                    </p>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => copyToClipboard(credential.blockchainTxId)}
                    >
                      <FiCopy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          {isApproved && (
            <Card>
              <h3 className="font-semibold text-gray-900 mb-4">Actions</h3>
              <div className="space-y-3">
                <Button 
                  className="w-full" 
                  icon={FiShare2}
                  onClick={() => setShowShareModal(true)}
                >
                  Share Credential
                </Button>
                <Button variant="outline" className="w-full" icon={FiDownload}>
                  Download PDF
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full" 
                  icon={FiPrinter}
                  onClick={() => window.print()}
                >
                  Print
                </Button>
              </div>
            </Card>
          )}

          {/* QR Code */}
          {isApproved && credential.verificationCode && (
            <Card className="text-center">
              <h3 className="font-semibold text-gray-900 mb-4">Verification QR Code</h3>
              <div className="flex justify-center mb-4">
                <QRCodeSVG
                  value={verificationUrl}
                  size={180}
                  level="H"
                  includeMargin
                />
              </div>
              <p className="font-mono text-xl font-bold text-primary-600 mb-2">
                {credential.verificationCode}
              </p>
              <p className="text-xs text-gray-500">
                Scan or enter code at verify portal
              </p>
              <Button 
                variant="ghost" 
                size="sm" 
                className="mt-2"
                onClick={() => copyToClipboard(credential.verificationCode)}
              >
                <FiCopy className="w-4 h-4 mr-1" />
                Copy Code
              </Button>
            </Card>
          )}

          {/* Verification Status */}
          <Card className={isApproved ? 'bg-green-50 border-green-200' : 'bg-gray-50'}>
            <div className="flex items-center gap-3">
              {isApproved ? (
                <FiCheckCircle className="w-8 h-8 text-green-600" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gray-200" />
              )}
              <div>
                <p className="font-semibold text-gray-900">
                  {isApproved ? 'Verified by HEC' : 'Pending Verification'}
                </p>
                <p className="text-sm text-gray-500">
                  {isApproved 
                    ? 'This credential is authentic'
                    : 'Awaiting HEC verification'
                  }
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Share Modal */}
      <Modal
        isOpen={showShareModal}
        onClose={() => {
          setShowShareModal(false);
          setShareLink('');
        }}
        title="Share Credential"
      >
        <p className="text-gray-600 mb-4">
          Generate a share link that allows anyone to verify your credential.
        </p>

        <div className="space-y-4">
          <div>
            <label className="label">Verification URL</label>
            <div className="flex gap-2">
              <Input
                value={verificationUrl}
                readOnly
                className="font-mono text-sm"
              />
              <Button 
                variant="outline"
                onClick={() => copyToClipboard(verificationUrl)}
              >
                <FiCopy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <Alert type="info">
            Anyone with this link can verify your credential's authenticity.
          </Alert>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button 
            variant="secondary"
            onClick={() => {
              setShowShareModal(false);
              setShareLink('');
            }}
          >
            Close
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default StudentCredentialView;
