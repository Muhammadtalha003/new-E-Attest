/**
 * HEC (Verification Authority) Service
 * 
 * Handles HEC verification, approval, and rejection of credentials.
 */

const { Op } = require('sequelize');
const { Credential, User, Organization, AuditLog } = require('../models');
const logger = require('../config/logger');
const { CREDENTIAL_STATUS, VERIFICATION_STATUS } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');
const blockchainService = require('./blockchain.service');

class HECService {
    /**
     * Get pending credentials for verification
     */
    async getPendingCredentials(options = {}) {
        const { page = 1, limit = 10, universityId = null, search = null } = options;

        const where = {
            status: CREDENTIAL_STATUS.VALIDATED,
            isRevoked: false
        };

        if (universityId) {
            where.universityId = universityId;
        }

        const include = [
            {
                model: User,
                as: 'student',
                attributes: ['id', 'email', 'firstName', 'lastName', 'studentRefId']
            },
            {
                model: Organization,
                as: 'university',
                attributes: ['id', 'name', 'code', 'city']
            }
        ];

        if (search) {
            include[0].where = {
                [Op.or]: [
                    { firstName: { [Op.iLike]: `%${search}%` } },
                    { lastName: { [Op.iLike]: `%${search}%` } },
                    { studentRefId: { [Op.iLike]: `%${search}%` } }
                ]
            };
        }

        const { count, rows } = await Credential.findAndCountAll({
            where,
            include,
            order: [['createdAt', 'ASC']], // Oldest first
            limit,
            offset: (page - 1) * limit
        });

        return {
            credentials: rows,
            pagination: {
                total: count,
                page,
                limit,
                totalPages: Math.ceil(count / limit)
            }
        };
    }

    /**
     * Get credential for verification
     */
    async getCredentialForVerification(credentialId) {
        const credential = await Credential.findOne({
            where: {
                [Op.or]: [
                    { id: credentialId },
                    { credentialId }
                ]
            },
            include: [
                {
                    model: User,
                    as: 'student',
                    attributes: ['id', 'email', 'firstName', 'lastName', 'studentRefId']
                },
                {
                    model: Organization,
                    as: 'university',
                    attributes: ['id', 'name', 'code', 'city', 'contactEmail']
                }
            ]
        });

        if (!credential) {
            throw new ApiError(404, 'Credential not found');
        }

        return credential;
    }

    /**
     * Approve credential
     */
    async approveCredential(credentialId, hecUserId, remarks = null) {
        const credential = await this.getCredentialForVerification(credentialId);

        if (credential.status === CREDENTIAL_STATUS.APPROVED) {
            throw new ApiError(400, 'Credential already approved');
        }

        if (credential.status !== CREDENTIAL_STATUS.VALIDATED) {
            throw new ApiError(400, 'Only validated credentials can be approved');
        }

        // Store approval on blockchain
        let verificationTxId = null;
        try {
            verificationTxId = await blockchainService.storeVerificationDecision({
                credentialId: credential.credentialId,
                decision: 'APPROVED',
                hecUserId,
                admissionHash: credential.admissionHash,
                academicHash: credential.academicHash,
                remarks,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            logger.warn('Blockchain verification storage failed:', error.message);
        }

        // Update credential
        await credential.update({
            status: CREDENTIAL_STATUS.APPROVED,
            hecVerifiedBy: hecUserId,
            hecVerifiedAt: new Date(),
            hecRemarks: remarks,
            verificationTxId
        });

        // Audit log
        await AuditLog.create({
            userId: hecUserId,
            action: 'HEC_APPROVED',
            entityType: 'Credential',
            entityId: credential.id,
            description: `HEC approved credential ${credential.credentialId}`,
            newValue: {
                status: CREDENTIAL_STATUS.APPROVED,
                verificationTxId
            }
        });

        logger.info(`Credential approved by HEC: ${credential.credentialId}`);

        // Refresh credential
        const updatedCredential = await this.getCredentialForVerification(credentialId);

        return {
            credential: updatedCredential,
            message: 'Credential approved successfully',
            blockchainTxId: verificationTxId
        };
    }

    /**
     * Reject credential
     */
    async rejectCredential(credentialId, hecUserId, reason) {
        if (!reason || reason.trim().length < 10) {
            throw new ApiError(400, 'Rejection reason is required (minimum 10 characters)');
        }

        const credential = await this.getCredentialForVerification(credentialId);

        if (credential.status === CREDENTIAL_STATUS.REJECTED) {
            throw new ApiError(400, 'Credential already rejected');
        }

        if (credential.status === CREDENTIAL_STATUS.APPROVED) {
            throw new ApiError(400, 'Cannot reject an approved credential. Use revocation instead.');
        }

        // Store rejection on blockchain
        let verificationTxId = null;
        try {
            verificationTxId = await blockchainService.storeVerificationDecision({
                credentialId: credential.credentialId,
                decision: 'REJECTED',
                hecUserId,
                reason,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            logger.warn('Blockchain rejection storage failed:', error.message);
        }

        // Update credential
        await credential.update({
            status: CREDENTIAL_STATUS.REJECTED,
            hecVerifiedBy: hecUserId,
            hecVerifiedAt: new Date(),
            hecRemarks: reason,
            verificationTxId
        });

        // Audit log
        await AuditLog.create({
            userId: hecUserId,
            action: 'HEC_REJECTED',
            entityType: 'Credential',
            entityId: credential.id,
            description: `HEC rejected credential ${credential.credentialId}`,
            newValue: {
                status: CREDENTIAL_STATUS.REJECTED,
                reason,
                verificationTxId
            }
        });

        logger.info(`Credential rejected by HEC: ${credential.credentialId}`);

        const updatedCredential = await this.getCredentialForVerification(credentialId);

        return {
            credential: updatedCredential,
            message: 'Credential rejected',
            blockchainTxId: verificationTxId
        };
    }

    /**
     * Revoke credential
     */
    async revokeCredential(credentialId, hecUserId, reason) {
        if (!reason || reason.trim().length < 10) {
            throw new ApiError(400, 'Revocation reason is required (minimum 10 characters)');
        }

        const credential = await this.getCredentialForVerification(credentialId);

        if (credential.isRevoked) {
            throw new ApiError(400, 'Credential already revoked');
        }

        // Store revocation on blockchain
        let revocationTxId = null;
        try {
            revocationTxId = await blockchainService.revokeCredential({
                credentialId: credential.credentialId,
                revokedBy: hecUserId,
                reason,
                previousStatus: credential.status,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            logger.warn('Blockchain revocation storage failed:', error.message);
        }

        // Update credential
        await credential.update({
            status: CREDENTIAL_STATUS.REVOKED,
            isRevoked: true,
            revokedBy: hecUserId,
            revokedAt: new Date(),
            revocationReason: reason,
            revocationTxId
        });

        // Audit log
        await AuditLog.create({
            userId: hecUserId,
            action: 'CREDENTIAL_REVOKED',
            entityType: 'Credential',
            entityId: credential.id,
            description: `Credential revoked: ${credential.credentialId}`,
            newValue: {
                isRevoked: true,
                reason,
                revocationTxId
            }
        });

        logger.info(`Credential revoked: ${credential.credentialId}`);

        const updatedCredential = await this.getCredentialForVerification(credentialId);

        return {
            credential: updatedCredential,
            message: 'Credential revoked successfully',
            blockchainTxId: revocationTxId
        };
    }

    /**
     * Get all credentials (for HEC dashboard)
     */
    async getAllCredentials(options = {}) {
        const {
            page = 1,
            limit = 10,
            status = null,
            universityId = null,
            search = null,
            sortBy = 'createdAt',
            sortOrder = 'DESC'
        } = options;

        const where = {};

        if (status) {
            where.status = status;
        }

        if (universityId) {
            where.universityId = universityId;
        }

        const include = [
            {
                model: User,
                as: 'student',
                attributes: ['id', 'email', 'firstName', 'lastName', 'studentRefId'],
                ...(search ? {
                    where: {
                        [Op.or]: [
                            { firstName: { [Op.iLike]: `%${search}%` } },
                            { lastName: { [Op.iLike]: `%${search}%` } },
                            { studentRefId: { [Op.iLike]: `%${search}%` } }
                        ]
                    }
                } : {})
            },
            {
                model: Organization,
                as: 'university',
                attributes: ['id', 'name', 'code', 'city']
            }
        ];

        const { count, rows } = await Credential.findAndCountAll({
            where,
            include,
            order: [[sortBy, sortOrder]],
            limit,
            offset: (page - 1) * limit,
            distinct: true
        });

        return {
            credentials: rows,
            pagination: {
                total: count,
                page,
                limit,
                totalPages: Math.ceil(count / limit)
            }
        };
    }

    /**
     * Get HEC dashboard statistics
     */
    async getDashboardStats() {
        const stats = {
            totalCredentials: 0,
            pendingVerification: 0,
            approvedToday: 0,
            approvedThisMonth: 0,
            rejectedThisMonth: 0,
            revokedTotal: 0,
            byUniversity: [],
            recentActivity: []
        };

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const monthStart = new Date();
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);

        stats.totalCredentials = await Credential.count();
        stats.pendingVerification = await Credential.count({
            where: { status: CREDENTIAL_STATUS.VALIDATED }
        });
        stats.approvedToday = await Credential.count({
            where: {
                status: CREDENTIAL_STATUS.APPROVED,
                hecVerifiedAt: { [Op.gte]: today }
            }
        });
        stats.approvedThisMonth = await Credential.count({
            where: {
                status: CREDENTIAL_STATUS.APPROVED,
                hecVerifiedAt: { [Op.gte]: monthStart }
            }
        });
        stats.rejectedThisMonth = await Credential.count({
            where: {
                status: CREDENTIAL_STATUS.REJECTED,
                hecVerifiedAt: { [Op.gte]: monthStart }
            }
        });
        stats.revokedTotal = await Credential.count({
            where: { isRevoked: true }
        });

        // Stats by university
        const universities = await Organization.findAll({
            where: { type: 'university' },
            attributes: ['id', 'name', 'code']
        });

        for (const uni of universities) {
            const pending = await Credential.count({
                where: { universityId: uni.id, status: CREDENTIAL_STATUS.VALIDATED }
            });
            const approved = await Credential.count({
                where: { universityId: uni.id, status: CREDENTIAL_STATUS.APPROVED }
            });

            stats.byUniversity.push({
                university: uni.name,
                code: uni.code,
                pending,
                approved
            });
        }

        // Recent activity
        stats.recentActivity = await AuditLog.findAll({
            where: {
                action: { [Op.in]: ['HEC_APPROVED', 'HEC_REJECTED', 'CREDENTIAL_REVOKED'] }
            },
            include: [{
                model: User,
                as: 'user',
                attributes: ['firstName', 'lastName']
            }],
            order: [['createdAt', 'DESC']],
            limit: 10
        });

        return stats;
    }

    /**
     * Get verification history for a credential
     */
    async getVerificationHistory(credentialId) {
        const credential = await this.getCredentialForVerification(credentialId);

        const history = await AuditLog.findAll({
            where: {
                entityType: 'Credential',
                entityId: credential.id
            },
            include: [{
                model: User,
                as: 'user',
                attributes: ['firstName', 'lastName', 'email', 'role']
            }],
            order: [['createdAt', 'ASC']]
        });

        return {
            credential,
            history
        };
    }
}

module.exports = new HECService();
