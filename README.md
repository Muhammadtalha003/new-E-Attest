# E-Attestation & Degree Verification System

A production-ready blockchain-based degree verification system using Hyperledger Fabric.

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         E-Attestation System                             │
├─────────────────────────────────────────────────────────────────────────┤
│  Frontend (React.js)                                                     │
│  ├── University Dashboard                                                │
│  ├── HEC Dashboard                                                       │
│  ├── Student Portal                                                      │
│  └── Public Verification Portal                                          │
├─────────────────────────────────────────────────────────────────────────┤
│  Backend (Node.js/Express)                                               │
│  ├── Authentication & Authorization (JWT + RBAC)                         │
│  ├── REST APIs                                                           │
│  ├── University ERP Integration                                          │
│  ├── Academic Validation Engine                                          │
│  └── Blockchain Gateway                                                  │
├─────────────────────────────────────────────────────────────────────────┤
│  Hyperledger Fabric Network                                              │
│  ├── Organizations: University, HEC                                      │
│  ├── Chaincode: Degree Verification Smart Contracts                      │
│  └── Immutable Ledger                                                    │
├─────────────────────────────────────────────────────────────────────────┤
│  University ERP Database (Read-Only)                                     │
│  └── PostgreSQL/MySQL                                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

## 📋 Prerequisites

- Node.js v18+ 
- Docker & Docker Compose
- Go 1.20+ (for chaincode)
- PostgreSQL 14+
- Git

## 🚀 Quick Start

### 1. Clone and Setup

```bash
cd e-attestation-system
```

### 2. Start the Blockchain Network

```bash
cd blockchain/network
./start-network.sh
```

### 3. Deploy Chaincode

```bash
./deploy-chaincode.sh
```

### 4. Setup Backend

```bash
cd ../../backend
cp .env.example .env
# Edit .env with your configuration
npm install
npm run migrate
npm run seed
npm run dev
```

### 5. Setup Frontend

```bash
cd ../frontend
npm install
npm run dev
```

## 👥 User Roles

| Role | Description | Capabilities |
|------|-------------|--------------|
| University Admin | Manages student records | Submit admission/degree records |
| HEC Verifier | Verification authority | Approve/reject credentials |
| Student | Degree holder | View credentials, share verification |
| Third-Party | Employers/Institutions | Verify credentials publicly |

## 🔐 Security Features

- SHA-256 cryptographic hashing
- JWT-based authentication
- Role-based access control (RBAC)
- Permissioned blockchain access
- HTTPS API endpoints
- Comprehensive audit logging
- No PII stored on blockchain

## 📁 Project Structure

```
e-attestation-system/
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Auth, validation middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Helper functions
│   │   └── blockchain/     # Fabric SDK integration
│   └── tests/              # API tests
├── frontend/               # React.js application
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── context/        # React context
│   │   └── utils/          # Utilities
├── blockchain/             # Hyperledger Fabric
│   ├── network/            # Network configuration
│   ├── chaincode/          # Smart contracts
│   └── scripts/            # Deployment scripts
└── docs/                   # Documentation
```

## 🔄 Functional Flow

### Phase 1: Admission Registration
1. University admin triggers admission registration
2. System fetches data from university ERP
3. SHA-256 hash generated from admission data
4. Hash + metadata stored on blockchain
5. Student Reference ID generated

### Phase 2: Degree Completion
1. Fetch complete academic record from ERP
2. Automated validation:
   - Core courses verification
   - Electives completion
   - Credit hours satisfaction
3. If valid: Generate hash, store on blockchain
4. If invalid: Notify university with details

### Phase 3: HEC Verification
1. HEC reviews validation results
2. Approve or reject credential
3. Decision recorded on blockchain

### Phase 4: Credential Issuance
1. Generate digital credential
2. Link to blockchain record
3. Student can access and share

### Phase 5: Public Verification
1. Third party enters Credential ID
2. System queries blockchain
3. Returns verification status (no private data)

### Phase 6: Revocation (if needed)
1. Authorized authority initiates revocation
2. New blockchain transaction recorded
3. Credential marked as revoked

## 📡 API Endpoints

See [API Documentation](./docs/API.md) for complete details.

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - User logout

### University APIs
- `POST /api/university/admission` - Register admission
- `POST /api/university/degree` - Submit degree completion
- `GET /api/university/students` - List students

### HEC APIs
- `GET /api/hec/pending` - Pending verifications
- `POST /api/hec/verify` - Approve/reject credential

### Student APIs
- `GET /api/student/credentials` - View credentials
- `GET /api/student/share/:id` - Generate share link

### Public APIs
- `GET /api/verify/:credentialId` - Verify credential

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# Integration tests
npm run test:integration
```

## 📄 License

MIT License - See [LICENSE](./LICENSE) for details.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📞 Support

For issues and questions, please open a GitHub issue.
