import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { format } from 'date-fns';
import { 
  FiCheckCircle, 
  FiXCircle, 
  FiAlertTriangle,
  FiUser,
  FiBook,
  FiCalendar,
  FiAward,
  FiHash,
  FiHome,
  FiPrinter
} from 'react-icons/fi';
import { verificationAPI } from '@services/api';
import Card from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import { LoadingScreen } from '@components/ui/Spinner';
import Alert from '@components/ui/Alert';

const VerificationResultPage = () => {
  const { verificationCode } = useParams();
  const [searchParams] = useSearchParams();
  const isHashVerification = searchParams.get('type') === 'hash';
  
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const verifyCredential = async () => {
      try {
        setLoading(true);
        setError('');
        
        let response;
        if (isHashVerification) {
          response = await verificationAPI.verifyHash(verificationCode);
        } else {
          response = await verificationAPI.verify(verificationCode);
        }
        
        setResult(response.data.data);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Credential not found. Please check the verification code and try again.');
        } else {
          setError(err.response?.data?.message || 'Verification failed. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    verifyCredential();
  }, [verificationCode, isHashVerification]);

  if (loading) {
    return <LoadingScreen message="Verifying credential..." />;
  }

  if (error) {
    return (
      <div className="min-h-[80vh] bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiXCircle className="w-10 h-10 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Verification Failed
            </h1>
            <p className="text-gray-500 mb-6">{error}</p>
            <div className="flex justify-center gap-4">
              <Link to="/verify">
                <Button variant="outline">Try Again</Button>
              </Link>
              <Link to="/">
                <Button icon={FiHome}>Go Home</Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const isValid = result?.status === 'approved';
  const isRevoked = result?.status === 'revoked';

  return (
    <div className="min-h-[80vh] bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Status Banner */}
        <Card className={`mb-6 ${
          isRevoked 
            ? 'bg-red-50 border-red-200' 
            : isValid 
              ? 'bg-green-50 border-green-200' 
              : 'bg-yellow-50 border-yellow-200'
        }`}>
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              isRevoked 
                ? 'bg-red-100' 
                : isValid 
                  ? 'bg-green-100' 
                  : 'bg-yellow-100'
            }`}>
              {isRevoked ? (
                <FiAlertTriangle className="w-8 h-8 text-red-600" />
              ) : isValid ? (
                <FiCheckCircle className="w-8 h-8 text-green-600" />
              ) : (
                <FiAlertTriangle className="w-8 h-8 text-yellow-600" />
              )}
            </div>
            <div className="flex-1">
              <h1 className={`text-2xl font-bold ${
                isRevoked 
                  ? 'text-red-900' 
                  : isValid 
                    ? 'text-green-900' 
                    : 'text-yellow-900'
              }`}>
                {isRevoked 
                  ? 'Credential Revoked' 
                  : isValid 
                    ? 'Credential Verified' 
                    : 'Pending Verification'
                }
              </h1>
              <p className={
                isRevoked 
                  ? 'text-red-700' 
                  : isValid 
                    ? 'text-green-700' 
                    : 'text-yellow-700'
              }>
                {isRevoked 
                  ? 'This credential has been revoked and is no longer valid.'
                  : isValid 
                    ? 'This credential is authentic and has been verified by HEC.'
                    : 'This credential is pending verification by HEC.'
                }
              </p>
            </div>
          </div>
        </Card>

        {isRevoked && result.revocationReason && (
          <Alert type="error" title="Revocation Reason" className="mb-6">
            {result.revocationReason}
          </Alert>
        )}

        {/* Credential Details */}
        <Card className="mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Credential Details</h2>
              <p className="text-gray-500 text-sm">
                Verified on {format(new Date(), 'PPP')}
              </p>
            </div>
            <Badge status={result?.status} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Student Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <FiUser className="w-4 h-4" />
                Student Information
              </h3>
              <div className="space-y-3 pl-6">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Full Name</p>
                  <p className="font-medium text-gray-900">{result?.studentName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Registration Number</p>
                  <p className="font-medium text-gray-900">{result?.registrationNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Father's Name</p>
                  <p className="font-medium text-gray-900">{result?.fatherName || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Academic Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <FiBook className="w-4 h-4" />
                Academic Information
              </h3>
              <div className="space-y-3 pl-6">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Degree Title</p>
                  <p className="font-medium text-gray-900">{result?.degreeTitle}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Program</p>
                  <p className="font-medium text-gray-900">{result?.program}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">CGPA</p>
                  <p className="font-medium text-gray-900">{result?.cgpa}</p>
                </div>
              </div>
            </div>

            {/* Institution Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <FiAward className="w-4 h-4" />
                Institution
              </h3>
              <div className="space-y-3 pl-6">
                <div>
                  <p className="text-xs text-gray-500 uppercase">University</p>
                  <p className="font-medium text-gray-900">{result?.universityName}</p>
                </div>
              </div>
            </div>

            {/* Date Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <FiCalendar className="w-4 h-4" />
                Dates
              </h3>
              <div className="space-y-3 pl-6">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Enrollment Date</p>
                  <p className="font-medium text-gray-900">
                    {result?.enrollmentDate 
                      ? format(new Date(result.enrollmentDate), 'PPP')
                      : 'N/A'
                    }
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Graduation Date</p>
                  <p className="font-medium text-gray-900">
                    {result?.graduationDate 
                      ? format(new Date(result.graduationDate), 'PPP')
                      : 'N/A'
                    }
                  </p>
                </div>
                {isValid && result?.verifiedAt && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Verified On</p>
                    <p className="font-medium text-gray-900">
                      {format(new Date(result.verifiedAt), 'PPP')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Blockchain Information */}
        {isValid && result?.blockchainTxId && (
          <Card className="mb-6">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <FiHash className="w-4 h-4" />
              Blockchain Verification
            </h3>
            
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 space-y-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Document Hash</p>
                  <p className="font-mono text-xs text-gray-900 break-all bg-gray-50 p-2 rounded">
                    {result?.documentHash}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Blockchain Transaction ID</p>
                  <p className="font-mono text-xs text-gray-900 break-all bg-gray-50 p-2 rounded">
                    {result?.blockchainTxId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Verification Code</p>
                  <p className="font-mono text-lg font-bold text-primary-600">
                    {result?.verificationCode}
                  </p>
                </div>
              </div>
              
              <div className="flex-shrink-0 flex flex-col items-center">
                <QRCodeSVG
                  value={`${window.location.origin}/verify/${result?.verificationCode}`}
                  size={120}
                  level="H"
                  includeMargin
                />
                <p className="text-xs text-gray-500 mt-2">Scan to verify</p>
              </div>
            </div>
          </Card>
        )}

        {/* Actions */}
        <div className="flex justify-center gap-4 no-print">
          <Link to="/verify">
            <Button variant="outline">Verify Another</Button>
          </Link>
          {isValid && (
            <Button icon={FiPrinter} onClick={() => window.print()}>
              Print Result
            </Button>
          )}
          <Link to="/">
            <Button variant="secondary" icon={FiHome}>
              Go Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerificationResultPage;
