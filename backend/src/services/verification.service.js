/**
 * Verification Service
 * 
 * Handles public credential verification.
 */

const { Op } = require('sequelize');
const QRCode = require('qrcode');
const { Credential, User, Organization, VerificationRequest } = require('../models');
const logger = require('../config/logger');
const { CREDENTIAL_STATUS } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');
const blockchainService = require('./blockchain.service');

class VerificationService {
    /**
     * Verify credential by ID (public)
     */
    async verifyCredential(credentialId, requesterInfo = {}) {
        try {
            // Find credential
            const credential = await Credential.findOne({
                where: {
                    credentialId
                },
                include: [
                    {
                        model: Organization,
                        as: 'university',
                        attributes: ['name', 'code', 'city', 'country', 'logoUrl']
                    }
                ],
                attributes: [
                    'id',
                    'credentialId',
                    'degreeType',
                    'degreeName',
                    'major',
                    'admissionDate',
                    'graduationDate',
                    'status',
                    'isRevoked',
                    'revokedAt',
                    'revocationReason',
                    'hecVerifiedAt',
                    'admissionHash',
                    'academicHash',
                    'admissionTxId',
                    'academicTxId',
                    'verificationTxId'
                ]
            });

            if (!credential) {
                // Log failed verification attempt
                await this.logVerificationRequest(null, requesterInfo, {
                    success: false,
                    error: 'Credential not found'
                });

                return {
                    verified: false,
                    status: 'NOT_FOUND',
                    message: 'No credential found with this ID',
                    credentialId
                };
            }

            // Verify on blockchain if available
            let blockchainVerified = false;
            let blockchainData = null;
            
            try {
                blockchainData = await blockchainService.verifyCredential(credentialId);
                blockchainVerified = blockchainData?.exists === true;
            } catch (error) {
                logger.warn('Blockchain verification failed:', error.message);
            }

            // Prepare verification result
            const result = {
                verified: false,
                status: credential.status.toUpperCase(),
                credentialId: credential.credentialId,
                isRevoked: credential.isRevoked,
                blockchainVerified,
                credential: null,
                message: ''
            };

            // Check revocation status
            if (credential.isRevoked) {
                result.status = 'REVOKED';
                result.message = 'This credential has been revoked';
                result.revokedAt = credential.revokedAt;
                result.revocationReason = credential.revocationReason;
                
                await this.logVerificationRequest(credential.id, requesterInfo, result);
                return result;
            }

            // Check approval status
            if (credential.status === CREDENTIAL_STATUS.APPROVED) {
                result.verified = true;
                result.status = 'VERIFIED';
                result.message = 'Credential is valid and verified';
                
                // Return only non-sensitive data
                result.credential = {
                    credentialId: credential.credentialId,
                    degreeType: credential.degreeType,
                    degreeName: credential.degreeName,
                    major: credential.major,
                    admissionYear: new Date(credential.admissionDate).getFullYear(),
                    graduationYear: credential.graduationDate ? new Date(credential.graduationDate).getFullYear() : null,
                    university: {
                        name: credential.university.name,
                        code: credential.university.code,
                        city: credential.university.city,
                        country: credential.university.country,
                        logoUrl: credential.university.logoUrl
                    },
                    verifiedAt: credential.hecVerifiedAt,
                    blockchainHashes: {
                        admission: credential.admissionHash,
                        academic: credential.academicHash
                    },
                    blockchainTransactions: {
                        admission: credential.admissionTxId,
                        academic: credential.academicTxId,
                        verification: credential.verificationTxId
                    }
                };
            } else if (credential.status === CREDENTIAL_STATUS.REJECTED) {
                result.message = 'This credential was not approved by the verification authority';
            } else if (credential.status === CREDENTIAL_STATUS.VALIDATED) {
                result.status = 'PENDING';
                result.message = 'This credential is pending verification by HEC';
            } else {
                result.status = 'PROCESSING';
                result.message = 'This credential is still being processed';
            }

            // Log verification request
            await this.logVerificationRequest(credential.id, requesterInfo, result);

            return result;

        } catch (error) {
            logger.error('Verification error:', error);
            throw new ApiError(500, 'Verification failed');
        }
    }

    /**
     * Log verification request
     */
    async logVerificationRequest(credentialId, requesterInfo, result) {
        try {
            await VerificationRequest.create({
                credentialId,
                requesterId: requesterInfo.userId || null,
                requesterEmail: requesterInfo.email || null,
                requesterOrganization: requesterInfo.organization || null,
                purpose: requesterInfo.purpose || null,
                verificationResult: result,
                ipAddress: requesterInfo.ipAddress || null,
                userAgent: requesterInfo.userAgent || null
            });
        } catch (error) {
            logger.error('Failed to log verification request:', error);
        }
    }

    /**
     * Generate verification QR code
     */
    async generateQRCode(credentialId) {
        const credential = await Credential.findOne({
            where: { credentialId }
        });

        if (!credential) {
            throw new ApiError(404, 'Credential not found');
        }

        if (credential.status !== CREDENTIAL_STATUS.APPROVED) {
            throw new ApiError(400, 'QR code can only be generated for approved credentials');
        }

        // Generate verification URL
        const verificationUrl = `${process.env.FRONTEND_URL}/verify/${credentialId}`;

        // Generate QR code
        const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
            width: 300,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#ffffff'
            }
        });

        // Update credential with QR code URL
        await credential.update({ qrCodeUrl: qrCodeDataUrl });

        return {
            credentialId,
            qrCode: qrCodeDataUrl,
            verificationUrl
        };
    }

    /**
     * Get verification statistics
     */
    async getVerificationStats(credentialId) {
        const credential = await Credential.findOne({
            where: { credentialId }
        });

        if (!credential) {
            throw new ApiError(404, 'Credential not found');
        }

        const stats = {
            totalVerifications: await VerificationRequest.count({
                where: { credentialId: credential.id }
            }),
            last30Days: await VerificationRequest.count({
                where: {
                    credentialId: credential.id,
                    createdAt: {
                        [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                    }
                }
            }),
            recentVerifications: await VerificationRequest.findAll({
                where: { credentialId: credential.id },
                attributes: ['createdAt', 'requesterOrganization', 'verificationResult'],
                order: [['createdAt', 'DESC']],
                limit: 10
            })
        };

        return stats;
    }

    /**
     * Bulk verify credentials
     */
    async bulkVerify(credentialIds) {
        const results = [];

        for (const id of credentialIds) {
            try {
                const result = await this.verifyCredential(id, {});
                results.push({
                    credentialId: id,
                    ...result
                });
            } catch (error) {
                results.push({
                    credentialId: id,
                    verified: false,
                    error: error.message
                });
            }
        }

        return results;
    }

    /**
     * Get blockchain transaction details
     */
    async getBlockchainDetails(credentialId) {
        const credential = await Credential.findOne({
            where: { credentialId },
            attributes: [
                'credentialId',
                'admissionHash',
                'academicHash',
                'admissionTxId',
                'academicTxId',
                'verificationTxId',
                'revocationTxId'
            ]
        });

        if (!credential) {
            throw new ApiError(404, 'Credential not found');
        }

        // Fetch from blockchain
        let blockchainRecords = null;
        try {
            blockchainRecords = await blockchainService.getCredentialHistory(credentialId);
        } catch (error) {
            logger.warn('Failed to fetch blockchain records:', error.message);
        }

        return {
            credentialId: credential.credentialId,
            hashes: {
                admission: credential.admissionHash,
                academic: credential.academicHash
            },
            transactions: {
                admission: credential.admissionTxId,
                academic: credential.academicTxId,
                verification: credential.verificationTxId,
                revocation: credential.revocationTxId
            },
            blockchainRecords
        };
    }
}

module.exports = new VerificationService();
