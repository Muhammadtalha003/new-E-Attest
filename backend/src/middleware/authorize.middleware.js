/**
 * Authorization Middleware
 * 
 * Handles role-based access control (RBAC).
 */

const { ROLES, ERROR_CODES } = require('../config/constants');
const logger = require('../config/logger');

/**
 * Check if user has required role(s)
 * @param  {...string} allowedRoles - Roles that are allowed access
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: ERROR_CODES.UNAUTHORIZED,
                message: 'Authentication required'
            });
        }

        const userRole = req.user.role;

        // Super admin has access to everything
        if (userRole === ROLES.SUPER_ADMIN) {
            return next();
        }

        // Check if user's role is in allowed roles
        if (!allowedRoles.includes(userRole)) {
            logger.warn(`Authorization failed: User ${req.user.id} with role ${userRole} tried to access resource requiring ${allowedRoles.join(', ')}`);
            
            return res.status(403).json({
                success: false,
                error: ERROR_CODES.FORBIDDEN,
                message: 'You do not have permission to perform this action'
            });
        }

        next();
    };
};

/**
 * Check if user belongs to a specific organization
 * @param {string} orgType - Organization type ('university' or 'hec')
 */
const authorizeOrganization = (orgType) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: ERROR_CODES.UNAUTHORIZED,
                message: 'Authentication required'
            });
        }

        // Super admin bypasses organization check
        if (req.user.role === ROLES.SUPER_ADMIN) {
            return next();
        }

        const organization = req.user.organization;

        if (!organization) {
            return res.status(403).json({
                success: false,
                error: ERROR_CODES.FORBIDDEN,
                message: 'User is not associated with any organization'
            });
        }

        if (organization.type !== orgType) {
            return res.status(403).json({
                success: false,
                error: ERROR_CODES.FORBIDDEN,
                message: `This action requires ${orgType} organization access`
            });
        }

        next();
    };
};

/**
 * Check if user can access a specific credential
 */
const authorizeCredentialAccess = async (req, res, next) => {
    try {
        const { Credential } = require('../models');
        const credentialId = req.params.credentialId || req.params.id;

        if (!credentialId) {
            return next();
        }

        const credential = await Credential.findOne({
            where: { 
                $or: [
                    { id: credentialId },
                    { credentialId: credentialId }
                ]
            }
        });

        if (!credential) {
            return res.status(404).json({
                success: false,
                error: ERROR_CODES.NOT_FOUND,
                message: 'Credential not found'
            });
        }

        const userRole = req.user.role;

        // Check access based on role
        switch (userRole) {
            case ROLES.SUPER_ADMIN:
                // Full access
                break;

            case ROLES.UNIVERSITY_ADMIN:
                // Can only access credentials from their university
                if (credential.universityId !== req.user.organizationId) {
                    return res.status(403).json({
                        success: false,
                        error: ERROR_CODES.FORBIDDEN,
                        message: 'You can only access credentials from your university'
                    });
                }
                break;

            case ROLES.HEC_VERIFIER:
                // Can access all credentials for verification
                break;

            case ROLES.STUDENT:
                // Can only access their own credentials
                if (credential.studentId !== req.user.id) {
                    return res.status(403).json({
                        success: false,
                        error: ERROR_CODES.FORBIDDEN,
                        message: 'You can only access your own credentials'
                    });
                }
                break;

            default:
                return res.status(403).json({
                    success: false,
                    error: ERROR_CODES.FORBIDDEN,
                    message: 'Access denied'
                });
        }

        // Attach credential to request
        req.credential = credential;
        next();

    } catch (error) {
        logger.error('Credential authorization error:', error);
        next(error);
    }
};

module.exports = {
    authorize,
    authorizeOrganization,
    authorizeCredentialAccess,
    // Export role constants for convenience
    ROLES
};
