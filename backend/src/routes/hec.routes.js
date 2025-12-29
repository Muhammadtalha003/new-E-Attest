/**
 * HEC (Verification Authority) Routes
 */

const express = require('express');
const router = express.Router();
const hecController = require('../controllers/hec.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize, authorizeOrganization, ROLES } = require('../middleware/authorize.middleware');
const { hecVerificationValidator, revocationValidator, paginationValidator } = require('../middleware/validation.middleware');
const { auditMiddleware } = require('../middleware/audit.middleware');

// All routes require authentication and HEC role
router.use(authenticate);
router.use(authorize(ROLES.HEC_VERIFIER, ROLES.SUPER_ADMIN));

// Dashboard
router.get('/dashboard', hecController.getDashboard);

// Pending credentials
router.get('/pending',
    paginationValidator,
    hecController.getPendingCredentials
);

// All credentials
router.get('/credentials',
    paginationValidator,
    hecController.getAllCredentials
);

// Single credential
router.get('/credential/:credentialId',
    hecController.getCredential
);

router.get('/credential/:credentialId/history',
    hecController.getCredentialHistory
);

// Verification actions
router.post('/approve',
    auditMiddleware('HEC_APPROVE', 'Credential'),
    hecController.approveCredential
);

router.post('/reject',
    auditMiddleware('HEC_REJECT', 'Credential'),
    hecController.rejectCredential
);

router.post('/revoke',
    auditMiddleware('REVOKE_CREDENTIAL', 'Credential'),
    revocationValidator,
    hecController.revokeCredential
);

// Bulk operations
router.post('/bulk-approve',
    auditMiddleware('BULK_HEC_APPROVE', 'Credential'),
    hecController.bulkApprove
);

module.exports = router;
