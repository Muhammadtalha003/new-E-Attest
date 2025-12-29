/**
 * Application Constants
 * 
 * Defines all constant values used throughout the application.
 */

module.exports = {
    // User Roles
    ROLES: {
        SUPER_ADMIN: 'super_admin',
        UNIVERSITY_ADMIN: 'university_admin',
        HEC_VERIFIER: 'hec_verifier',
        STUDENT: 'student',
        THIRD_PARTY: 'third_party'
    },

    // Credential Status
    CREDENTIAL_STATUS: {
        PENDING: 'pending',
        VALIDATED: 'validated',
        APPROVED: 'approved',
        REJECTED: 'rejected',
        REVOKED: 'revoked'
    },

    // Verification Status
    VERIFICATION_STATUS: {
        PENDING: 'pending',
        APPROVED: 'approved',
        REJECTED: 'rejected'
    },

    // Academic Validation Status
    VALIDATION_STATUS: {
        PENDING: 'pending',
        PASSED: 'passed',
        FAILED: 'failed'
    },

    // Degree Types
    DEGREE_TYPES: {
        BACHELORS: 'bachelors',
        MASTERS: 'masters',
        PHD: 'phd',
        DIPLOMA: 'diploma',
        CERTIFICATE: 'certificate'
    },

    // Blockchain Transaction Types
    TRANSACTION_TYPES: {
        ADMISSION_REGISTERED: 'ADMISSION_REGISTERED',
        ACADEMIC_RECORD_STORED: 'ACADEMIC_RECORD_STORED',
        VALIDATION_COMPLETED: 'VALIDATION_COMPLETED',
        HEC_APPROVED: 'HEC_APPROVED',
        HEC_REJECTED: 'HEC_REJECTED',
        CREDENTIAL_ISSUED: 'CREDENTIAL_ISSUED',
        CREDENTIAL_REVOKED: 'CREDENTIAL_REVOKED'
    },

    // Validation Requirements
    VALIDATION_REQUIREMENTS: {
        MIN_CREDIT_HOURS: {
            bachelors: 120,
            masters: 30,
            phd: 60,
            diploma: 40,
            certificate: 15
        },
        MIN_CGPA: 2.0,
        PASS_PERCENTAGE: 40
    },

    // Error Codes
    ERROR_CODES: {
        UNAUTHORIZED: 'UNAUTHORIZED',
        FORBIDDEN: 'FORBIDDEN',
        NOT_FOUND: 'NOT_FOUND',
        VALIDATION_ERROR: 'VALIDATION_ERROR',
        BLOCKCHAIN_ERROR: 'BLOCKCHAIN_ERROR',
        DATABASE_ERROR: 'DATABASE_ERROR',
        DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
        INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
        TOKEN_EXPIRED: 'TOKEN_EXPIRED',
        ALREADY_EXISTS: 'ALREADY_EXISTS'
    },

    // Pagination
    PAGINATION: {
        DEFAULT_PAGE: 1,
        DEFAULT_LIMIT: 10,
        MAX_LIMIT: 100
    }
};
