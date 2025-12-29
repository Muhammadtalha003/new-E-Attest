import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { 
  FiBell, 
  FiMail, 
  FiShield, 
  FiGlobe, 
  FiMoon, 
  FiSun,
  FiSmartphone,
  FiSave
} from 'react-icons/fi';
import Card from '@components/ui/Card';
import Button from '@components/ui/Button';
import Select from '@components/ui/Select';

const SettingsPage = () => {
  const [theme, setTheme] = useState('light');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit } = useForm({
    defaultValues: {
      emailNotifications: true,
      pushNotifications: true,
      credentialUpdates: true,
      verificationAlerts: true,
      marketingEmails: false,
      twoFactorAuth: false,
      loginAlerts: true,
      sessionTimeout: '30',
      language: 'en',
      timezone: 'Asia/Karachi',
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // API call would go here
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setIsSubmitting(false);
    }
  };

  const Toggle = ({ label, description, ...props }) => (
    <label className="flex items-start gap-4 cursor-pointer">
      <div className="relative mt-1">
        <input type="checkbox" className="sr-only peer" {...props} />
        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
      </div>
      <div>
        <p className="font-medium text-gray-900">{label}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
    </label>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your account preferences</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Notification Settings */}
        <Card className="mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiBell className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
              <p className="text-sm text-gray-500">Choose how you want to be notified</p>
            </div>
          </div>

          <div className="space-y-6">
            <Toggle
              label="Email Notifications"
              description="Receive important updates via email"
              {...register('emailNotifications')}
            />
            <Toggle
              label="Push Notifications"
              description="Receive notifications in your browser"
              {...register('pushNotifications')}
            />
            <Toggle
              label="Credential Updates"
              description="Get notified when credential status changes"
              {...register('credentialUpdates')}
            />
            <Toggle
              label="Verification Alerts"
              description="Receive alerts for new verification requests"
              {...register('verificationAlerts')}
            />
            <Toggle
              label="Marketing Emails"
              description="Receive news and promotional emails"
              {...register('marketingEmails')}
            />
          </div>
        </Card>

        {/* Security Settings */}
        <Card className="mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiShield className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Security</h3>
              <p className="text-sm text-gray-500">Protect your account</p>
            </div>
          </div>

          <div className="space-y-6">
            <Toggle
              label="Two-Factor Authentication"
              description="Add an extra layer of security to your account"
              {...register('twoFactorAuth')}
            />
            <Toggle
              label="Login Alerts"
              description="Get notified of new sign-ins to your account"
              {...register('loginAlerts')}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Session Timeout
              </label>
              <Select
                {...register('sessionTimeout')}
                options={[
                  { value: '15', label: '15 minutes' },
                  { value: '30', label: '30 minutes' },
                  { value: '60', label: '1 hour' },
                  { value: '120', label: '2 hours' },
                  { value: '480', label: '8 hours' },
                ]}
                className="max-w-xs"
              />
              <p className="mt-1 text-sm text-gray-500">
                Automatically log out after inactivity
              </p>
            </div>
          </div>
        </Card>

        {/* Appearance Settings */}
        <Card className="mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiGlobe className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Appearance & Language</h3>
              <p className="text-sm text-gray-500">Customize your experience</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Theme Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Theme
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                    theme === 'light'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <FiSun className="w-5 h-5" />
                  <span className="font-medium">Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                    theme === 'dark'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <FiMoon className="w-5 h-5" />
                  <span className="font-medium">Dark</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('system')}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                    theme === 'system'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <FiSmartphone className="w-5 h-5" />
                  <span className="font-medium">System</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Language
                </label>
                <Select
                  {...register('language')}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'ur', label: 'Urdu (اردو)' },
                    { value: 'ar', label: 'Arabic (العربية)' },
                  ]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Timezone
                </label>
                <Select
                  {...register('timezone')}
                  options={[
                    { value: 'Asia/Karachi', label: 'Pakistan (PKT)' },
                    { value: 'Asia/Dubai', label: 'UAE (GST)' },
                    { value: 'Europe/London', label: 'London (GMT)' },
                    { value: 'America/New_York', label: 'New York (EST)' },
                  ]}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Data & Privacy */}
        <Card className="mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <FiMail className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Data & Privacy</h3>
              <p className="text-sm text-gray-500">Manage your data</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Download Your Data</p>
                <p className="text-sm text-gray-500">Get a copy of all your data</p>
              </div>
              <Button variant="secondary" size="sm">
                Request Download
              </Button>
            </div>
            <div className="p-4 bg-red-50 rounded-lg flex items-center justify-between">
              <div>
                <p className="font-medium text-red-900">Delete Account</p>
                <p className="text-sm text-red-600">Permanently delete your account and all data</p>
              </div>
              <Button variant="danger" size="sm">
                Delete Account
              </Button>
            </div>
          </div>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button type="submit" loading={isSubmitting} icon={FiSave}>
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
