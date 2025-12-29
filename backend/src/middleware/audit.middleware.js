/**
 * Audit Middleware
 * 
 * Automatically logs actions for audit trail.
 */

const { AuditLog } = require('../models');
const logger = require('../config/logger');

/**
 * Create audit log entry
 */
const createAuditLog = async (data) => {
    try {
        await AuditLog.create(data);
    } catch (error) {
        logger.error('Failed to create audit log:', error);
    }
};

/**
 * Middleware to log requests
 */
const auditMiddleware = (action, entityType = null) => {
    return async (req, res, next) => {
        // Store original json method
        const originalJson = res.json.bind(res);

        // Override json method to capture response
        res.json = async (data) => {
            // Create audit log after response
            const auditData = {
                userId: req.userId || null,
                action,
                entityType,
                entityId: req.params.id || req.params.credentialId || null,
                description: `${action} - ${req.method} ${req.path}`,
                ipAddress: req.ip || req.connection.remoteAddress,
                userAgent: req.headers['user-agent'],
                status: res.statusCode < 400 ? 'success' : 'failure',
                metadata: {
                    method: req.method,
                    path: req.path,
                    query: req.query,
                    statusCode: res.statusCode
                }
            };

            if (res.statusCode >= 400 && data.message) {
                auditData.errorMessage = data.message;
            }

            // Log asynchronously
            createAuditLog(auditData);

            // Call original json
            return originalJson(data);
        };

        next();
    };
};

/**
 * Helper to manually create audit logs
 */
const logAudit = async (req, action, entityType, entityId, description, oldValue = null, newValue = null) => {
    await createAuditLog({
        userId: req.userId || null,
        action,
        entityType,
        entityId,
        description,
        oldValue,
        newValue,
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'],
        status: 'success'
    });
};

module.exports = {
    auditMiddleware,
    logAudit,
    createAuditLog
};
