/**
 * Student Service
 * 
 * Handles student-related operations.
 */

const { Op } = require('sequelize');
const { Credential, User, Organization, VerificationRequest } = require('../models');
const logger = require('../config/logger');
const { CREDENTIAL_STATUS } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');
const verificationService = require('./verification.service');

class StudentService {
    /**
     * Get student's credentials
     */
    async getCredentials(studentId) {
        const credentials = await Credential.findAll({
            where: { studentId },
            include: [{
                model: Organization,
                as: 'university',
                attributes: ['id', 'name', 'code', 'logoUrl']
            }],
            order: [['createdAt', 'DESC']]
        });

        return credentials;
    }

    /**
     * Get credential details
     */
    async getCredentialDetails(studentId, credentialId) {
        const credential = await Credential.findOne({
            where: {
                studentId,
                [Op.or]: [
                    { id: credentialId },
                    { credentialId }
                ]
            },
            include: [
                {
                    model: Organization,
                    as: 'university',
                    attributes: ['id', 'name', 'code', 'city', 'country', 'logoUrl', 'contactEmail']
                },
                {
                    model: User,
                    as: 'hecVerifier',
                    attributes: ['firstName', 'lastName']
                }
            ]
        });

        if (!credential) {
            throw new ApiError(404, 'Credential not found');
        }

        return credential;
    }

    /**
     * Get verification QR code for credential
     */
    async getQRCode(studentId, credentialId) {
        const credential = await this.getCredentialDetails(studentId, credentialId);

        if (credential.status !== CREDENTIAL_STATUS.APPROVED) {
            throw new ApiError(400, 'QR code is only available for approved credentials');
        }

        // Generate QR code if not exists
        if (!credential.qrCodeUrl) {
            return await verificationService.generateQRCode(credential.credentialId);
        }

        return {
            credentialId: credential.credentialId,
            qrCode: credential.qrCodeUrl,
            verificationUrl: `${process.env.FRONTEND_URL}/verify/${credential.credentialId}`
        };
    }

    /**
     * Generate shareable verification link
     */
    async generateShareLink(studentId, credentialId, expiresIn = null) {
        const credential = await this.getCredentialDetails(studentId, credentialId);

        if (credential.status !== CREDENTIAL_STATUS.APPROVED) {
            throw new ApiError(400, 'Share link is only available for approved credentials');
        }

        const shareLink = `${process.env.FRONTEND_URL}/verify/${credential.credentialId}`;

        return {
            credentialId: credential.credentialId,
            shareLink,
            degreeName: credential.degreeName,
            universityName: credential.university.name
        };
    }

    /**
     * Get verification history for credential
     */
    async getVerificationHistory(studentId, credentialId) {
        const credential = await this.getCredentialDetails(studentId, credentialId);

        const verifications = await VerificationRequest.findAll({
            where: { credentialId: credential.id },
            attributes: [
                'id',
                'requesterOrganization',
                'purpose',
                'verificationResult',
                'createdAt'
            ],
            order: [['createdAt', 'DESC']],
            limit: 50
        });

        return {
            credentialId: credential.credentialId,
            totalVerifications: verifications.length,
            verifications: verifications.map(v => ({
                id: v.id,
                organization: v.requesterOrganization || 'Anonymous',
                purpose: v.purpose,
                result: v.verificationResult?.verified ? 'Successful' : 'Failed',
                date: v.createdAt
            }))
        };
    }

    /**
     * Get student dashboard statistics
     */
    async getDashboardStats(studentId) {
        const stats = {
            totalCredentials: 0,
            approved: 0,
            pending: 0,
            rejected: 0,
            totalVerifications: 0,
            recentVerifications: []
        };

        // Count credentials
        stats.totalCredentials = await Credential.count({ where: { studentId } });
        stats.approved = await Credential.count({
            where: { studentId, status: CREDENTIAL_STATUS.APPROVED }
        });
        stats.pending = await Credential.count({
            where: { studentId, status: { [Op.in]: [CREDENTIAL_STATUS.PENDING, CREDENTIAL_STATUS.VALIDATED] } }
        });
        stats.rejected = await Credential.count({
            where: { studentId, status: CREDENTIAL_STATUS.REJECTED }
        });

        // Get credentials for verification count
        const credentials = await Credential.findAll({
            where: { studentId },
            attributes: ['id']
        });

        const credentialIds = credentials.map(c => c.id);

        if (credentialIds.length > 0) {
            stats.totalVerifications = await VerificationRequest.count({
                where: { credentialId: { [Op.in]: credentialIds } }
            });

            stats.recentVerifications = await VerificationRequest.findAll({
                where: { credentialId: { [Op.in]: credentialIds } },
                attributes: ['requesterOrganization', 'verificationResult', 'createdAt'],
                order: [['createdAt', 'DESC']],
                limit: 5
            });
        }

        return stats;
    }

    /**
     * Get student profile with credentials summary
     */
    async getProfile(studentId) {
        const user = await User.findByPk(studentId, {
            attributes: ['id', 'email', 'firstName', 'lastName', 'studentRefId', 'createdAt'],
            include: [{
                model: Organization,
                as: 'organization',
                attributes: ['id', 'name', 'code', 'logoUrl']
            }]
        });

        if (!user) {
            throw new ApiError(404, 'Student not found');
        }

        const credentials = await this.getCredentials(studentId);
        const stats = await this.getDashboardStats(studentId);

        return {
            profile: user,
            credentials,
            stats
        };
    }

    /**
     * Download credential certificate (returns data for PDF generation)
     */
    async getCertificateData(studentId, credentialId) {
        const credential = await Credential.findOne({
            where: {
                studentId,
                [Op.or]: [
                    { id: credentialId },
                    { credentialId }
                ],
                status: CREDENTIAL_STATUS.APPROVED
            },
            include: [
                {
                    model: User,
                    as: 'student',
                    attributes: ['firstName', 'lastName', 'studentRefId']
                },
                {
                    model: Organization,
                    as: 'university',
                    attributes: ['name', 'code', 'city', 'country', 'logoUrl']
                }
            ]
        });

        if (!credential) {
            throw new ApiError(404, 'Approved credential not found');
        }

        // Generate QR code if not exists
        let qrCode = credential.qrCodeUrl;
        if (!qrCode) {
            const qrResult = await verificationService.generateQRCode(credential.credentialId);
            qrCode = qrResult.qrCode;
        }

        return {
            certificateData: {
                credentialId: credential.credentialId,
                studentName: `${credential.student.firstName} ${credential.student.lastName}`,
                studentRefId: credential.student.studentRefId,
                degreeName: credential.degreeName,
                degreeType: credential.degreeType,
                major: credential.major,
                cgpa: credential.cgpa,
                admissionDate: credential.admissionDate,
                graduationDate: credential.graduationDate,
                university: credential.university,
                verifiedAt: credential.hecVerifiedAt,
                qrCode,
                verificationUrl: `${process.env.FRONTEND_URL}/verify/${credential.credentialId}`,
                blockchainHash: credential.academicHash
            }
        };
    }
}

module.exports = new StudentService();
