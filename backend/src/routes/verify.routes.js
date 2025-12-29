/**
 * Public Verification Routes
 */

const express = require('express');
const router = express.Router();
const verifyController = require('../controllers/verify.controller');
const { optionalAuth } = require('../middleware/auth.middleware');
const { auditMiddleware } = require('../middleware/audit.middleware');

// All verification routes are public but can optionally have auth
router.use(optionalAuth);

// Verify single credential
router.get('/:credentialId',
    auditMiddleware('PUBLIC_VERIFICATION', 'Credential'),
    verifyController.verifyCredential
);

// Verify with requester information
router.post('/:credentialId',
    auditMiddleware('PUBLIC_VERIFICATION_WITH_INFO', 'Credential'),
    verifyController.verifyWithInfo
);

// Bulk verification
router.post('/bulk',
    auditMiddleware('BULK_PUBLIC_VERIFICATION', 'Credential'),
    verifyController.bulkVerify
);

// Get blockchain details (for transparency)
router.get('/:credentialId/blockchain',
    verifyController.getBlockchainDetails
);

module.exports = router;
