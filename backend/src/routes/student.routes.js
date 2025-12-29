/**
 * Student Routes
 */

const express = require('express');
const router = express.Router();
const studentController = require('../controllers/student.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize, ROLES } = require('../middleware/authorize.middleware');

// All routes require authentication and student role
router.use(authenticate);
router.use(authorize(ROLES.STUDENT, ROLES.SUPER_ADMIN));

// Dashboard
router.get('/dashboard', studentController.getDashboard);

// Profile
router.get('/profile', studentController.getProfile);

// Credentials
router.get('/credentials', studentController.getCredentials);

router.get('/credential/:credentialId', studentController.getCredentialDetails);

router.get('/credential/:credentialId/qr', studentController.getQRCode);

router.get('/credential/:credentialId/share', studentController.getShareLink);

router.get('/credential/:credentialId/verifications', studentController.getVerificationHistory);

router.get('/credential/:credentialId/certificate', studentController.getCertificate);

module.exports = router;
