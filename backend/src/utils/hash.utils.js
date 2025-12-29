/**
 * Hash Utility
 * 
 * Provides SHA-256 hashing functions for data integrity.
 */

const crypto = require('crypto');

/**
 * Generate SHA-256 hash of data
 * @param {Object|string} data - Data to hash
 * @returns {string} - Hex-encoded SHA-256 hash
 */
const generateHash = (data) => {
    const stringData = typeof data === 'object' ? JSON.stringify(data) : String(data);
    return crypto.createHash('sha256').update(stringData).digest('hex');
};

/**
 * Generate hash for admission data
 * @param {Object} admissionData - Student admission details
 * @returns {string} - SHA-256 hash
 */
const hashAdmissionData = (admissionData) => {
    // Normalize and sort data for consistent hashing
    const normalized = {
        studentId: admissionData.studentId,
        firstName: admissionData.firstName?.toLowerCase().trim(),
        lastName: admissionData.lastName?.toLowerCase().trim(),
        cnic: admissionData.cnic?.replace(/-/g, ''),
        dateOfBirth: admissionData.dateOfBirth,
        fatherName: admissionData.fatherName?.toLowerCase().trim(),
        admissionDate: admissionData.admissionDate,
        programId: admissionData.programId,
        departmentId: admissionData.departmentId,
        universityCode: admissionData.universityCode
    };

    return generateHash(normalized);
};

/**
 * Generate hash for academic record
 * @param {Object} academicData - Complete academic record
 * @returns {string} - SHA-256 hash
 */
const hashAcademicRecord = (academicData) => {
    const normalized = {
        studentId: academicData.studentId,
        programId: academicData.programId,
        degreeType: academicData.degreeType,
        degreeName: academicData.degreeName,
        major: academicData.major,
        admissionDate: academicData.admissionDate,
        graduationDate: academicData.graduationDate,
        cgpa: parseFloat(academicData.cgpa).toFixed(2),
        totalCreditHours: academicData.totalCreditHours,
        coursesCompleted: academicData.coursesCompleted,
        coreCoursesCompleted: academicData.coreCoursesCompleted,
        electivesCompleted: academicData.electivesCompleted,
        universityCode: academicData.universityCode
    };

    return generateHash(normalized);
};

/**
 * Verify hash matches data
 * @param {Object|string} data - Original data
 * @param {string} hash - Hash to verify against
 * @returns {boolean} - True if hash matches
 */
const verifyHash = (data, hash) => {
    const computedHash = generateHash(data);
    return computedHash === hash;
};

/**
 * Generate unique credential ID
 * @param {string} universityCode - University code
 * @param {string} studentId - Student reference ID
 * @param {string} degreeType - Type of degree
 * @returns {string} - Unique credential ID
 */
const generateCredentialId = (universityCode, studentId, degreeType) => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(4).toString('hex').toUpperCase();
    const prefix = universityCode.substring(0, 3).toUpperCase();
    const degreeCode = degreeType.substring(0, 2).toUpperCase();
    
    return `${prefix}-${degreeCode}-${timestamp}-${random}`;
};

/**
 * Generate secure random token
 * @param {number} length - Token length in bytes
 * @returns {string} - Hex-encoded random token
 */
const generateSecureToken = (length = 32) => {
    return crypto.randomBytes(length).toString('hex');
};

module.exports = {
    generateHash,
    hashAdmissionData,
    hashAcademicRecord,
    verifyHash,
    generateCredentialId,
    generateSecureToken
};
