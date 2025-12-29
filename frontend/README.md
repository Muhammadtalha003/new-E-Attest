# E-Attestation System - Frontend

React-based frontend for the E-Attestation & Degree Verification System.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
src/
├── components/           # Reusable components
│   ├── layouts/          # Layout components
│   │   ├── PublicLayout.jsx
│   │   └── DashboardLayout.jsx
│   └── ui/               # UI components
│       ├── Alert.jsx
│       ├── Badge.jsx
│       ├── Button.jsx
│       ├── Card.jsx
│       ├── Input.jsx
│       ├── Modal.jsx
│       ├── Select.jsx
│       ├── Spinner.jsx
│       └── Table.jsx
│
├── context/              # React context providers
│   └── AuthContext.jsx
│
├── hooks/                # Custom React hooks
│   └── useHooks.js
│
├── pages/                # Page components
│   ├── admin/            # Admin portal pages
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminUsers.jsx
│   │   ├── AdminOrganizations.jsx
│   │   └── AdminAuditLogs.jsx
│   ├── auth/             # Authentication pages
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── ForgotPasswordPage.jsx
│   ├── hec/              # HEC verifier pages
│   │   ├── HECDashboard.jsx
│   │   ├── HECPendingVerifications.jsx
│   │   ├── HECVerificationDetails.jsx
│   │   ├── HECCredentials.jsx
│   │   └── HECRevocations.jsx
│   ├── public/           # Public pages
│   │   ├── HomePage.jsx
│   │   ├── VerifyPage.jsx
│   │   └── VerificationResultPage.jsx
│   ├── shared/           # Shared pages
│   │   ├── ProfilePage.jsx
│   │   ├── SettingsPage.jsx
│   │   └── NotFoundPage.jsx
│   ├── student/          # Student portal pages
│   │   ├── StudentDashboard.jsx
│   │   ├── StudentCredentials.jsx
│   │   ├── StudentCredentialView.jsx
│   │   └── StudentVerificationRequests.jsx
│   └── university/       # University admin pages
│       ├── UniversityDashboard.jsx
│       ├── UniversityCredentials.jsx
│       ├── NewCredential.jsx
│       ├── CredentialDetails.jsx
│       └── UniversityStudents.jsx
│
├── services/             # API services
│   └── api.js
│
├── utils/                # Utility functions
│   ├── constants.js
│   └── helpers.js
│
├── App.jsx               # Main app with routing
├── main.jsx              # React entry point
└── index.css             # Global styles
```

## 🔐 Authentication

The app uses JWT-based authentication with the following flow:

1. User logs in with email/password
2. Backend returns access token and user data
3. Token stored in localStorage
4. Token sent with every API request via Axios interceptor
5. Protected routes redirect to login if not authenticated

## 👤 User Roles

| Role | Dashboard | Access |
|------|-----------|--------|
| `super_admin` | /admin | Full system access |
| `university_admin` | /university | Manage credentials for their university |
| `hec_verifier` | /hec | Review and verify credentials |
| `student` | /student | View and share own credentials |

## 🎨 UI Components

### Button
```jsx
<Button variant="primary" size="md" icon={FiPlus} loading={false}>
  Click Me
</Button>
```

### Input
```jsx
<Input
  label="Email"
  type="email"
  icon={FiMail}
  error="Invalid email"
  {...register('email')}
/>
```

### Card
```jsx
<Card title="Card Title" padding={true}>
  Card content here
</Card>
```

### Badge
```jsx
<Badge status="approved" label="Verified" />
<Badge variant="primary" label="University Admin" />
```

### Modal
```jsx
<Modal isOpen={true} onClose={handleClose} title="Modal Title">
  Modal content
</Modal>
```

### Table
```jsx
<Table>
  <Table.Header>
    <Table.Row>
      <Table.Head>Name</Table.Head>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    <Table.Row>
      <Table.Cell>John Doe</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table>
```

## 📡 API Integration

API service is configured in `src/services/api.js`:

```javascript
import { credentialsAPI } from '@services/api';

// Get all credentials
const { data } = await credentialsAPI.getAll({ page: 1, limit: 10 });

// Create credential
await credentialsAPI.create(credentialData);
```

### Available API modules:
- `authAPI` - Authentication endpoints
- `credentialsAPI` - Credential management
- `hecAPI` - HEC verification endpoints
- `studentAPI` - Student portal endpoints
- `verificationAPI` - Public verification
- `adminAPI` - Admin endpoints

## 🪝 Custom Hooks

```javascript
import { useDebounce, useModal, useClipboard } from '@hooks/useHooks';

// Debounce search input
const debouncedSearch = useDebounce(searchTerm, 500);

// Modal state management
const { isOpen, open, close } = useModal();

// Copy to clipboard
const { copied, copy } = useClipboard();
await copy('Text to copy');
```

## 🎨 Styling

Using TailwindCSS with custom theme:

```javascript
// tailwind.config.js colors
{
  primary: { 50-900 },   // Blue
  success: { 50-900 },   // Green
  warning: { 50-900 },   // Yellow/Amber
  danger: { 50-900 },    // Red
}
```

### CSS Utilities

```css
/* Global styles in index.css */
.page-header { /* Page header container */ }
.page-title { /* Page title text */ }
.page-subtitle { /* Page subtitle text */ }
.stat-card { /* Statistics card */ }
.card-grid { /* Responsive grid layout */ }
```

## 🔗 Path Aliases

Configured in `vite.config.js`:

| Alias | Path |
|-------|------|
| `@components` | `src/components` |
| `@pages` | `src/pages` |
| `@services` | `src/services` |
| `@context` | `src/context` |
| `@hooks` | `src/hooks` |
| `@utils` | `src/utils` |
| `@assets` | `src/assets` |

## 📦 Dependencies

### Production
- `react` & `react-dom` - React framework
- `react-router-dom` - Client-side routing
- `react-query` - Server state management
- `react-hook-form` - Form handling
- `axios` - HTTP client
- `date-fns` - Date utilities
- `react-hot-toast` - Toast notifications
- `react-icons` - Icon library
- `qrcode.react` - QR code generation
- `recharts` - Charts

### Development
- `vite` - Build tool
- `tailwindcss` - CSS framework
- `eslint` - Linting
- `prettier` - Code formatting

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:coverage
```

## 📝 Environment Variables

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=E-Attestation System
```

## 🏗️ Building for Production

```bash
# Build
npm run build

# Preview build
npm run preview
```

Build output will be in `dist/` directory.

## 📄 License

MIT License
