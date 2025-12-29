/**
 * Authentication Routes
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize, ROLES } = require('../middleware/authorize.middleware');
const { loginValidator, registerValidator, changePasswordValidator } = require('../middleware/validation.middleware');
const { auditMiddleware } = require('../middleware/audit.middleware');

// Public routes
router.post('/login', 
    auditMiddleware('LOGIN_ATTEMPT'),
    loginValidator,
    authController.login
);

router.post('/refresh', authController.refreshToken);

// Protected routes
router.post('/logout',
    authenticate,
    auditMiddleware('LOGOUT'),
    authController.logout
);

router.post('/register',
    authenticate,
    authorize(ROLES.SUPER_ADMIN, ROLES.UNIVERSITY_ADMIN, ROLES.HEC_VERIFIER),
    auditMiddleware('USER_REGISTRATION'),
    registerValidator,
    authController.register
);

router.post('/change-password',
    authenticate,
    auditMiddleware('PASSWORD_CHANGE'),
    changePasswordValidator,
    authController.changePassword
);

router.get('/profile',
    authenticate,
    authController.getProfile
);

router.put('/profile',
    authenticate,
    auditMiddleware('PROFILE_UPDATE'),
    authController.updateProfile
);

router.get('/me',
    authenticate,
    authController.me
);

module.exports = router;
