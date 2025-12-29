import { Link } from 'react-router-dom';
import { FiHome, FiArrowLeft, FiSearch } from 'react-icons/fi';
import Button from '@components/ui/Button';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* 404 Illustration */}
        <div className="mb-8">
          <div className="text-9xl font-bold text-primary-600/20">404</div>
          <div className="relative -mt-16">
            <div className="w-32 h-32 mx-auto bg-primary-100 rounded-full flex items-center justify-center">
              <FiSearch className="w-16 h-16 text-primary-600" />
            </div>
          </div>
        </div>

        {/* Message */}
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Page Not Found
        </h1>
        <p className="text-gray-600 mb-8">
          Oops! The page you're looking for doesn't exist or has been moved.
          Please check the URL or navigate back to the homepage.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            as={Link}
            to="/"
            icon={FiHome}
          >
            Go to Homepage
          </Button>
          <Button
            variant="secondary"
            onClick={() => window.history.back()}
            icon={FiArrowLeft}
          >
            Go Back
          </Button>
        </div>

        {/* Help Links */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-4">Need help?</p>
          <div className="flex items-center justify-center gap-6 text-sm">
            <Link to="/verify" className="text-primary-600 hover:text-primary-700">
              Verify Credential
            </Link>
            <span className="text-gray-300">|</span>
            <Link to="/login" className="text-primary-600 hover:text-primary-700">
              Sign In
            </Link>
            <span className="text-gray-300">|</span>
            <a href="mailto:support@e-attestation.pk" className="text-primary-600 hover:text-primary-700">
              Contact Support
            </a>
          </div>
        </div>
      </div>

      {/* Background Decoration */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-100 rounded-full opacity-50" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary-100 rounded-full opacity-50" />
      </div>
    </div>
  );
};

export default NotFoundPage;
