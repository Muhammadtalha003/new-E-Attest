import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FiSearch, FiHash, FiCheckCircle, FiFileText } from 'react-icons/fi';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import Card from '@components/ui/Card';
import Alert from '@components/ui/Alert';

const VerifyPage = () => {
  const navigate = useNavigate();
  const [verifyMethod, setVerifyMethod] = useState('code'); // 'code' or 'hash'
  const [error, setError] = useState('');
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    setError('');
    try {
      if (verifyMethod === 'code') {
        // Navigate to verification result page
        navigate(`/verify/${data.verificationCode}`);
      } else {
        // Hash verification - would make API call
        navigate(`/verify/${data.documentHash}?type=hash`);
      }
    } catch (err) {
      setError('Verification failed. Please try again.');
    }
  };

  return (
    <div className="min-h-[80vh] bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiCheckCircle className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Verify a Credential
          </h1>
          <p className="text-gray-500">
            Enter the verification code or document hash to verify the authenticity 
            of an academic credential.
          </p>
        </div>

        <Card className="mb-6">
          {/* Verification Method Toggle */}
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => setVerifyMethod('code')}
              className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                verifyMethod === 'code'
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <FiHash className="w-5 h-5 mx-auto mb-1" />
              Verification Code
            </button>
            <button
              type="button"
              onClick={() => setVerifyMethod('hash')}
              className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                verifyMethod === 'hash'
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <FiFileText className="w-5 h-5 mx-auto mb-1" />
              Document Hash
            </button>
          </div>

          {error && (
            <Alert type="error" className="mb-4">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {verifyMethod === 'code' ? (
              <Input
                label="Verification Code"
                placeholder="Enter 8-character verification code (e.g., ABC12345)"
                {...register('verificationCode', {
                  required: 'Verification code is required',
                  minLength: { value: 8, message: 'Code must be 8 characters' },
                  maxLength: { value: 8, message: 'Code must be 8 characters' },
                })}
                error={errors.verificationCode?.message}
                className="font-mono text-lg tracking-wider"
              />
            ) : (
              <Input
                label="Document Hash (SHA-256)"
                placeholder="Enter the SHA-256 hash of the document"
                {...register('documentHash', {
                  required: 'Document hash is required',
                  minLength: { value: 64, message: 'Invalid hash format' },
                  maxLength: { value: 64, message: 'Invalid hash format' },
                })}
                error={errors.documentHash?.message}
                className="font-mono text-sm"
              />
            )}

            <Button
              type="submit"
              loading={isSubmitting}
              icon={FiSearch}
              className="w-full mt-4"
            >
              Verify Credential
            </Button>
          </form>
        </Card>

        {/* Help Section */}
        <Card className="bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">Where to find the verification code?</h3>
          <ul className="text-sm text-blue-800 space-y-2">
            <li>• Check the QR code on your certificate or attestation document</li>
            <li>• The code is printed below the QR code on the document</li>
            <li>• You can also scan the QR code with your phone camera</li>
            <li>• For hash verification, use the SHA-256 hash of the original PDF document</li>
          </ul>
        </Card>
      </div>
    </div>
  );
};

export default VerifyPage;
