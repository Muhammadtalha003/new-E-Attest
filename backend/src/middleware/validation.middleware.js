/**
 * Request Validation Middleware
 * 
 * Validates incoming request data using express-validator.
 */

const { body, param, query, validationResult } = require('express-validator');
const { ROLES, DEGREE_TYPES, CREDENTIAL_STATUS } = require('../config/constants');

/**
 * Handle validation errors
 */
const validate = (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: 'VALIDATION_ERROR',
            message: 'Validation failed',
            details: errors.array().map(err => ({
                field: err.path,
                message: err.msg,
                value: err.value
            }))
        });
    }
    
    next();
};

// ===========================================
// Authentication Validators
// ===========================================

const loginValidator = [
    body('email')
        .isEmail()
        .withMessage('Valid email is required')
        .normalizeEmail(),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
    validate
];

const registerValidator = [
    body('email')
        .isEmail()
        .withMessage('Valid email is required')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
    body('firstName')
        .notEmpty()
        .withMessage('First name is required')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('First name must be 2-100 characters'),
    body('lastName')
        .notEmpty()
        .withMessage('Last name is required')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Last name must be 2-100 characters'),
    body('role')
        .optional()
        .isIn(Object.values(ROLES))
        .withMessage('Invalid role'),
    validate
];

const changePasswordValidator = [
    body('currentPassword')
        .notEmpty()
        .withMessage('Current password is required'),
    body('newPassword')
        .isLength({ min: 8 })
        .withMessage('New password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
    body('confirmPassword')
        .custom((value, { req }) => {
            if (value !== req.body.newPassword) {
                throw new Error('Passwords do not match');
            }
            return true;
        }),
    validate
];

// ===========================================
// Admission Validators
// ===========================================

const admissionValidator = [
    body('studentRefId')
        .notEmpty()
        .withMessage('Student reference ID is required')
        .trim(),
    body('universityCode')
        .optional()
        .trim(),
    validate
];

// ===========================================
// Degree Completion Validators
// ===========================================

const degreeCompletionValidator = [
    body('studentRefId')
        .notEmpty()
        .withMessage('Student reference ID is required')
        .trim(),
    body('degreeType')
        .optional()
        .isIn(Object.values(DEGREE_TYPES))
        .withMessage('Invalid degree type'),
    validate
];

// ===========================================
// HEC Verification Validators
// ===========================================

const hecVerificationValidator = [
    body('credentialId')
        .notEmpty()
        .withMessage('Credential ID is required'),
    body('decision')
        .isIn(['approved', 'rejected'])
        .withMessage('Decision must be approved or rejected'),
    body('remarks')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Remarks must not exceed 1000 characters'),
    validate
];

// ===========================================
// Revocation Validators
// ===========================================

const revocationValidator = [
    body('credentialId')
        .notEmpty()
        .withMessage('Credential ID is required'),
    body('reason')
        .notEmpty()
        .withMessage('Revocation reason is required')
        .trim()
        .isLength({ min: 10, max: 1000 })
        .withMessage('Reason must be 10-1000 characters'),
    validate
];

// ===========================================
// Query Validators
// ===========================================

const paginationValidator = [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    query('sortBy')
        .optional()
        .trim(),
    query('sortOrder')
        .optional()
        .isIn(['asc', 'desc', 'ASC', 'DESC'])
        .withMessage('Sort order must be asc or desc'),
    validate
];

const credentialIdValidator = [
    param('credentialId')
        .notEmpty()
        .withMessage('Credential ID is required'),
    validate
];

// ===========================================
// Organization Validators
// ===========================================

const organizationValidator = [
    body('name')
        .notEmpty()
        .withMessage('Organization name is required')
        .trim()
        .isLength({ min: 2, max: 255 })
        .withMessage('Name must be 2-255 characters'),
    body('code')
        .notEmpty()
        .withMessage('Organization code is required')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Code must be 2-50 characters'),
    body('type')
        .isIn(['university', 'hec', 'other'])
        .withMessage('Invalid organization type'),
    body('contactEmail')
        .optional()
        .isEmail()
        .withMessage('Valid contact email is required'),
    validate
];

module.exports = {
    validate,
    loginValidator,
    registerValidator,
    changePasswordValidator,
    admissionValidator,
    degreeCompletionValidator,
    hecVerificationValidator,
    revocationValidator,
    paginationValidator,
    credentialIdValidator,
    organizationValidator
};
