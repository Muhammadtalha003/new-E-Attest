import { Outlet, Link } from 'react-router-dom';
import { FiShield, FiCheckCircle } from 'react-icons/fi';

const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <FiShield className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold text-gray-900">E-Attestation</span>
                <span className="hidden sm:inline text-sm text-gray-500 ml-2">
                  Degree Verification System
                </span>
              </div>
            </Link>
            
            <nav className="flex items-center gap-4">
              <Link 
                to="/verify" 
                className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors"
              >
                <FiCheckCircle className="w-5 h-5" />
                <span className="hidden sm:inline">Verify Credential</span>
              </Link>
              <Link 
                to="/login" 
                className="btn btn-primary btn-sm"
              >
                Login
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                  <FiShield className="w-6 h-6 text-white" />
                </div>
                <span className="text-lg font-bold">E-Attestation System</span>
              </div>
              <p className="text-gray-400 text-sm max-w-md">
                A blockchain-powered solution for secure and tamper-proof verification 
                of academic credentials. Built on Hyperledger Fabric for enterprise-grade 
                security and transparency.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/verify" className="hover:text-white transition-colors">Verify Credential</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Higher Education Commission</li>
                <li>Islamabad, Pakistan</li>
                <li>support@hec.gov.pk</li>
                <li>+92-51-1234567</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between">
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} E-Attestation System. All rights reserved.
            </p>
            <p className="text-sm text-gray-500 mt-2 sm:mt-0">
              Powered by Hyperledger Fabric
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
