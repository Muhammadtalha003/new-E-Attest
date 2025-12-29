/**
 * University Service
 * 
 * Handles university-related operations including ERP integration,
 * admission registration, and degree completion.
 */

const { Op } = require('sequelize');
const {
    User, Organization, Credential, AuditLog,
    UniversityStudent, UniversityProgram, UniversityEnrollment
} = require('../models');
const logger = require('../config/logger');
const { ROLES, CREDENTIAL_STATUS, VALIDATION_STATUS, DEGREE_TYPES } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');
const { hashAdmissionData, hashAcademicRecord, generateCredentialId } = require('../utils/hash.utils');
const { validateAcademicRecord } = require('../utils/validation.utils');
const blockchainService = require('./blockchain.service');

class UniversityService {
    /**
     * Fetch student data from university ERP
     */
    async fetchStudentFromERP(studentRefId, universityId) {
        try {
            // Fetch from university ERP database
            const student = await UniversityStudent.findOne({
                where: { studentId: studentRefId }
            });

            if (!student) {
                throw new ApiError(404, `Student not found in university ERP: ${studentRefId}`);
            }

            // Fetch program details
            const program = await UniversityProgram.findByPk(student.programId);

            return {
                student: student.toJSON(),
                program: program ? program.toJSON() : null
            };
        } catch (error) {
            if (error instanceof ApiError) throw error;
            logger.error('Error fetching from ERP:', error);
            throw new ApiError(500, 'Failed to fetch student data from university ERP');
        }
    }

    /**
     * Fetch complete academic record from ERP
     */
    async fetchAcademicRecordFromERP(studentRefId) {
        try {
            // Fetch student
            const student = await UniversityStudent.findOne({
                where: { studentId: studentRefId }
            });

            if (!student) {
                throw new ApiError(404, `Student not found: ${studentRefId}`);
            }

            // Fetch program
            const program = await UniversityProgram.findByPk(student.programId);

            // Fetch enrollments (courses taken)
            const enrollments = await UniversityEnrollment.findAll({
                where: { studentId: studentRefId }
            });

            // Calculate academic metrics
            let totalCreditHours = 0;
            let totalGradePoints = 0;
            let coreCoursesCompleted = 0;
            let electivesCompleted = 0;
            let coursesCompleted = 0;
            let coursesFailed = 0;

            for (const enrollment of enrollments) {
                if (enrollment.status === 'completed') {
                    totalCreditHours += enrollment.creditHours;
                    totalGradePoints += enrollment.gradePoints * enrollment.creditHours;
                    coursesCompleted++;

                    // Count core vs elective (simplified logic)
                    if (enrollment.courseId % 2 === 0) {
                        coreCoursesCompleted++;
                    } else {
                        electivesCompleted++;
                    }
                } else if (enrollment.status === 'failed') {
                    coursesFailed++;
                }
            }

            const cgpa = totalCreditHours > 0 ? (totalGradePoints / totalCreditHours) : 0;

            return {
                studentId: student.studentId,
                firstName: student.firstName,
                lastName: student.lastName,
                programId: student.programId,
                programName: program?.name,
                degreeType: program?.degreeType || 'bachelors',
                degreeName: program?.name,
                major: program?.name,
                admissionDate: student.admissionDate,
                totalCreditHours,
                cgpa: cgpa.toFixed(2),
                coreCoursesCompleted,
                electivesCompleted,
                coursesCompleted,
                coursesFailed,
                enrollments: enrollments.map(e => e.toJSON()),
                programRequirements: program ? {
                    requiredCredits: program.requiredCredits,
                    requiredCoreCourses: program.requiredCoreCourses,
                    requiredElectives: program.requiredElectives
                } : null
            };
        } catch (error) {
            if (error instanceof ApiError) throw error;
            logger.error('Error fetching academic record:', error);
            throw new ApiError(500, 'Failed to fetch academic record from university ERP');
        }
    }

    /**
     * Register student admission on blockchain
     */
    async registerAdmission(studentRefId, universityId, userId) {
        try {
            // Get university details
            const university = await Organization.findByPk(universityId);
            if (!university || university.type !== 'university') {
                throw new ApiError(400, 'Invalid university');
            }

            // Check if admission already registered
            const existingCredential = await Credential.findOne({
                where: {
                    studentRefId,
                    universityId,
                    admissionHash: { [Op.ne]: null }
                }
            });

            if (existingCredential) {
                throw new ApiError(409, 'Admission already registered for this student');
            }

            // Fetch student data from ERP
            const { student, program } = await this.fetchStudentFromERP(studentRefId, universityId);

            // Find or create user for student
            let studentUser = await User.findOne({ where: { studentRefId } });
            
            if (!studentUser) {
                studentUser = await User.create({
                    email: student.email || `${studentRefId}@${university.code}.edu`,
                    password: 'TempPass123!', // Should be changed on first login
                    firstName: student.firstName,
                    lastName: student.lastName,
                    role: ROLES.STUDENT,
                    studentRefId,
                    organizationId: universityId,
                    isActive: true
                });
            }

            // Prepare admission data for hashing
            const admissionData = {
                studentId: student.studentId,
                firstName: student.firstName,
                lastName: student.lastName,
                cnic: student.cnic,
                dateOfBirth: student.dateOfBirth,
                fatherName: student.fatherName,
                admissionDate: student.admissionDate,
                programId: student.programId,
                departmentId: student.departmentId,
                universityCode: university.code
            };

            // Generate hash
            const admissionHash = hashAdmissionData(admissionData);

            // Generate credential ID
            const credentialId = generateCredentialId(
                university.code,
                studentRefId,
                program?.degreeType || 'bachelors'
            );

            // Store on blockchain
            let admissionTxId = null;
            try {
                admissionTxId = await blockchainService.registerAdmission({
                    credentialId,
                    studentRefId,
                    admissionHash,
                    universityCode: university.code,
                    universityMSP: university.mspId,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                logger.warn('Blockchain registration failed, continuing with database only:', error.message);
            }

            // Create credential record
            const credential = await Credential.create({
                credentialId,
                studentId: studentUser.id,
                universityId,
                studentRefId,
                degreeType: program?.degreeType || DEGREE_TYPES.BACHELORS,
                degreeName: program?.name || 'Degree Program',
                major: program?.name,
                admissionDate: student.admissionDate,
                admissionHash,
                admissionTxId,
                status: CREDENTIAL_STATUS.PENDING
            });

            // Create audit log
            await AuditLog.create({
                userId,
                action: 'ADMISSION_REGISTERED',
                entityType: 'Credential',
                entityId: credential.id,
                description: `Admission registered for student ${studentRefId}`,
                newValue: {
                    credentialId,
                    studentRefId,
                    admissionHash,
                    admissionTxId
                }
            });

            logger.info(`Admission registered: ${credentialId} for student ${studentRefId}`);

            return {
                credential: credential.toJSON(),
                message: 'Admission registered successfully',
                blockchainTxId: admissionTxId
            };

        } catch (error) {
            if (error instanceof ApiError) throw error;
            logger.error('Error registering admission:', error);
            throw new ApiError(500, 'Failed to register admission');
        }
    }

    /**
     * Process degree completion
     */
    async processDegreeCompletion(studentRefId, universityId, userId, graduationDate = null) {
        try {
            // Get university
            const university = await Organization.findByPk(universityId);
            if (!university) {
                throw new ApiError(400, 'Invalid university');
            }

            // Find existing credential
            let credential = await Credential.findOne({
                where: {
                    studentRefId,
                    universityId
                }
            });

            if (!credential) {
                // If no admission record, register first
                const admissionResult = await this.registerAdmission(studentRefId, universityId, userId);
                credential = await Credential.findByPk(admissionResult.credential.id);
            }

            if (credential.academicHash) {
                throw new ApiError(409, 'Degree completion already processed');
            }

            // Fetch complete academic record
            const academicRecord = await this.fetchAcademicRecordFromERP(studentRefId);

            // Add graduation date
            academicRecord.graduationDate = graduationDate || new Date();
            academicRecord.universityCode = university.code;

            // Perform academic validation
            const validationResult = validateAcademicRecord(
                academicRecord,
                academicRecord.programRequirements || {
                    requiredCredits: 120,
                    requiredCoreCourses: 20,
                    requiredElectives: 5
                }
            );

            if (!validationResult.isValid) {
                // Update credential with failure
                await credential.update({
                    validationStatus: VALIDATION_STATUS.FAILED,
                    validationDetails: validationResult,
                    status: CREDENTIAL_STATUS.PENDING
                });

                // Log validation failure
                await AuditLog.create({
                    userId,
                    action: 'VALIDATION_FAILED',
                    entityType: 'Credential',
                    entityId: credential.id,
                    description: `Academic validation failed for student ${studentRefId}`,
                    newValue: validationResult
                });

                logger.warn(`Validation failed for student ${studentRefId}:`, validationResult.summary);

                return {
                    success: false,
                    credential: credential.toJSON(),
                    validationResult,
                    message: validationResult.summary
                };
            }

            // Generate academic record hash
            const academicHash = hashAcademicRecord(academicRecord);

            // Store on blockchain
            let academicTxId = null;
            try {
                academicTxId = await blockchainService.storeAcademicRecord({
                    credentialId: credential.credentialId,
                    studentRefId,
                    academicHash,
                    cgpa: academicRecord.cgpa,
                    totalCredits: academicRecord.totalCreditHours,
                    validationScore: validationResult.score,
                    universityCode: university.code,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                logger.warn('Blockchain storage failed:', error.message);
            }

            // Update credential
            await credential.update({
                academicHash,
                academicTxId,
                graduationDate: academicRecord.graduationDate,
                cgpa: academicRecord.cgpa,
                totalCreditHours: academicRecord.totalCreditHours,
                validationStatus: VALIDATION_STATUS.PASSED,
                validationDetails: validationResult,
                status: CREDENTIAL_STATUS.VALIDATED
            });

            // Audit log
            await AuditLog.create({
                userId,
                action: 'DEGREE_COMPLETION_PROCESSED',
                entityType: 'Credential',
                entityId: credential.id,
                description: `Degree completion processed for student ${studentRefId}`,
                newValue: {
                    academicHash,
                    academicTxId,
                    validationScore: validationResult.score
                }
            });

            logger.info(`Degree completion processed: ${credential.credentialId}`);

            return {
                success: true,
                credential: (await Credential.findByPk(credential.id)).toJSON(),
                validationResult,
                message: 'Degree completion processed successfully. Pending HEC verification.',
                blockchainTxId: academicTxId
            };

        } catch (error) {
            if (error instanceof ApiError) throw error;
            logger.error('Error processing degree completion:', error);
            throw new ApiError(500, 'Failed to process degree completion');
        }
    }

    /**
     * Get university students
     */
    async getStudents(universityId, options = {}) {
        const { page = 1, limit = 10, status = null, search = null } = options;

        const where = { universityId };
        
        if (status) {
            where.status = status;
        }

        const include = [{
            model: User,
            as: 'student',
            attributes: ['id', 'email', 'firstName', 'lastName', 'studentRefId']
        }];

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
            order: [['createdAt', 'DESC']],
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
     * Get credential details
     */
    async getCredentialDetails(credentialId, universityId) {
        const credential = await Credential.findOne({
            where: {
                [Op.or]: [
                    { id: credentialId },
                    { credentialId }
                ],
                universityId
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
                    attributes: ['id', 'name', 'code', 'logoUrl']
                }
            ]
        });

        if (!credential) {
            throw new ApiError(404, 'Credential not found');
        }

        return credential;
    }

    /**
     * Get university dashboard statistics
     */
    async getDashboardStats(universityId) {
        const stats = {
            totalStudents: 0,
            pendingVerification: 0,
            approved: 0,
            rejected: 0,
            revoked: 0,
            recentActivity: []
        };

        // Count credentials by status
        stats.totalStudents = await Credential.count({ where: { universityId } });
        stats.pendingVerification = await Credential.count({
            where: { universityId, status: CREDENTIAL_STATUS.VALIDATED }
        });
        stats.approved = await Credential.count({
            where: { universityId, status: CREDENTIAL_STATUS.APPROVED }
        });
        stats.rejected = await Credential.count({
            where: { universityId, status: CREDENTIAL_STATUS.REJECTED }
        });
        stats.revoked = await Credential.count({
            where: { universityId, isRevoked: true }
        });

        // Recent activity
        stats.recentActivity = await AuditLog.findAll({
            where: {
                entityType: 'Credential',
                action: {
                    [Op.in]: ['ADMISSION_REGISTERED', 'DEGREE_COMPLETION_PROCESSED', 'HEC_APPROVED', 'HEC_REJECTED']
                }
            },
            order: [['createdAt', 'DESC']],
            limit: 10
        });

        return stats;
    }
}

module.exports = new UniversityService();
