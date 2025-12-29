import { Link } from 'react-router-dom';
import { 
  FiShield, 
  FiCheckCircle, 
  FiLock, 
  FiDatabase, 
  FiUsers,
  FiArrowRight,
  FiSearch 
} from 'react-icons/fi';

const HomePage = () => {
  const features = [
    {
      icon: FiShield,
      title: 'Blockchain Security',
      description: 'Credentials are stored on Hyperledger Fabric blockchain, ensuring tamper-proof and immutable records.',
    },
    {
      icon: FiCheckCircle,
      title: 'Instant Verification',
      description: 'Verify any credential instantly using QR code or verification code without requiring login.',
    },
    {
      icon: FiLock,
      title: 'Data Privacy',
      description: 'Only hash values are stored on blockchain. Personal data remains secure and private.',
    },
    {
      icon: FiDatabase,
      title: 'ERP Integration',
      description: 'Seamlessly integrates with university ERP systems for automated data validation.',
    },
    {
      icon: FiUsers,
      title: 'Multi-Stakeholder',
      description: 'Supports universities, HEC, students, and third-party verifiers with role-based access.',
    },
    {
      icon: FiSearch,
      title: 'Audit Trail',
      description: 'Complete audit trail of all actions for transparency and accountability.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'University Submits',
      description: 'University admin uploads degree details from ERP system for attestation.',
    },
    {
      step: '02',
      title: 'HEC Verifies',
      description: 'HEC verifier reviews and approves the credential, storing hash on blockchain.',
    },
    {
      step: '03',
      title: 'Certificate Issued',
      description: 'Verified credential with QR code is issued to the student.',
    },
    {
      step: '04',
      title: 'Public Verification',
      description: 'Anyone can verify the credential using the public verification portal.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">
              Secure & Transparent
              <br />
              Degree Verification System
            </h1>
            <p className="text-xl text-primary-100 mb-8">
              A blockchain-powered E-Attestation platform that ensures the authenticity 
              of academic credentials through HEC verification and Hyperledger Fabric technology.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/verify" className="btn btn-lg bg-white text-primary-700 hover:bg-primary-50">
                <FiSearch className="w-5 h-5" />
                Verify a Credential
              </Link>
              <Link to="/login" className="btn btn-lg bg-primary-700 text-white hover:bg-primary-800 border-2 border-primary-400">
                Login to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <p className="text-4xl font-bold text-primary-600">150+</p>
              <p className="text-gray-500 mt-1">Universities</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-primary-600">50K+</p>
              <p className="text-gray-500 mt-1">Verified Credentials</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-primary-600">100K+</p>
              <p className="text-gray-500 mt-1">Verifications</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-primary-600">99.9%</p>
              <p className="text-gray-500 mt-1">Uptime</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              Our streamlined process ensures quick verification while maintaining the highest security standards.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((item, index) => (
              <div key={index} className="relative">
                <div className="bg-white rounded-xl p-6 shadow-card h-full">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                    <span className="text-lg font-bold text-primary-600">{item.step}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-500">{item.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <FiArrowRight className="hidden lg:block absolute top-1/2 -right-4 w-8 h-8 text-gray-300 -translate-y-1/2" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Key Features</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              Built with enterprise-grade technology to meet the highest standards of security and reliability.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-500">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Verify a Credential?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Use our public verification portal to instantly verify any degree or credential.
          </p>
          <Link 
            to="/verify" 
            className="btn btn-lg bg-white text-primary-700 hover:bg-primary-50"
          >
            <FiCheckCircle className="w-5 h-5" />
            Verify Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
