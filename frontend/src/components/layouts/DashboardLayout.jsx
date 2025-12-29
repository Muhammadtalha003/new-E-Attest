import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@context/AuthContext';
import {
  FiHome,
  FiFileText,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiUser,
  FiShield,
  FiCheckCircle,
  FiClock,
  FiList,
  FiActivity,
  FiAlertTriangle,
  FiBell,
  FiChevronDown,
} from 'react-icons/fi';
import clsx from 'clsx';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Get navigation items based on role
  const getNavItems = () => {
    switch (user?.role) {
      case 'university_admin':
        return [
          { icon: FiHome, label: 'Dashboard', path: '/university' },
          { icon: FiFileText, label: 'Credentials', path: '/university/credentials' },
          { icon: FiUsers, label: 'Students', path: '/university/students' },
        ];
      case 'hec_verifier':
        return [
          { icon: FiHome, label: 'Dashboard', path: '/hec' },
          { icon: FiClock, label: 'Pending Verifications', path: '/hec/pending' },
          { icon: FiCheckCircle, label: 'All Credentials', path: '/hec/credentials' },
          { icon: FiAlertTriangle, label: 'Revocations', path: '/hec/revocations' },
        ];
      case 'student':
        return [
          { icon: FiHome, label: 'Dashboard', path: '/student' },
          { icon: FiFileText, label: 'My Credentials', path: '/student/credentials' },
          { icon: FiList, label: 'Verification Requests', path: '/student/verification-requests' },
        ];
      case 'super_admin':
        return [
          { icon: FiHome, label: 'Dashboard', path: '/admin' },
          { icon: FiUsers, label: 'Users', path: '/admin/users' },
          { icon: FiShield, label: 'Organizations', path: '/admin/organizations' },
          { icon: FiActivity, label: 'Audit Logs', path: '/admin/audit-logs' },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  // Get role label
  const getRoleLabel = (role) => {
    switch (role) {
      case 'university_admin':
        return 'University Admin';
      case 'hec_verifier':
        return 'HEC Verifier';
      case 'student':
        return 'Student';
      case 'super_admin':
        return 'Super Admin';
      default:
        return role;
    }
  };

  // Get base path for profile/settings
  const getBasePath = () => {
    switch (user?.role) {
      case 'university_admin':
        return '/university';
      case 'hec_verifier':
        return '/hec';
      case 'student':
        return '/student';
      case 'super_admin':
        return '/admin';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'sidebar',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 h-16 border-b border-gray-200">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <FiShield className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-gray-900">E-Attestation</span>
          <button
            className="lg:hidden ml-auto p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
            onClick={() => setSidebarOpen(false)}
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={clsx(
                'sidebar-link',
                location.pathname === item.path && 'active'
              )}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* User Info */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              <FiUser className="w-5 h-5 text-primary-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {getRoleLabel(user?.role)}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between px-4 h-16">
            <button
              className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              onClick={() => setSidebarOpen(true)}
            >
              <FiMenu className="w-5 h-5" />
            </button>

            <div className="flex-1" />

            <div className="flex items-center gap-4">
              {/* Notifications */}
              <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
                <FiBell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
              </button>

              {/* User Menu */}
              <div className="relative">
                <button
                  className="flex items-center gap-2 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                >
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <FiUser className="w-4 h-4 text-primary-600" />
                  </div>
                  <span className="hidden sm:inline text-sm font-medium">
                    {user?.firstName}
                  </span>
                  <FiChevronDown className="w-4 h-4" />
                </button>

                {userMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
                      <div className="p-4 border-b border-gray-100">
                        <p className="font-medium text-gray-900">
                          {user?.firstName} {user?.lastName}
                        </p>
                        <p className="text-sm text-gray-500">{user?.email}</p>
                      </div>
                      <div className="py-2">
                        <Link
                          to={`${getBasePath()}/profile`}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <FiUser className="w-4 h-4" />
                          Profile
                        </Link>
                        <Link
                          to={`${getBasePath()}/settings`}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <FiSettings className="w-4 h-4" />
                          Settings
                        </Link>
                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            logout();
                          }}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full"
                        >
                          <FiLogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
