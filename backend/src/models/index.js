/**
 * Models Index
 * 
 * Exports all models and defines relationships.
 */

const { sequelize, universityDB } = require('../config/database');

// Import models
const User = require('./User');
const Organization = require('./Organization');
const Credential = require('./Credential');
const AuditLog = require('./AuditLog');
const VerificationRequest = require('./VerificationRequest');

// ===========================================
// Define Relationships
// ===========================================

// User - Organization
Organization.hasMany(User, {
    foreignKey: 'organizationId',
    as: 'users'
});
User.belongsTo(Organization, {
    foreignKey: 'organizationId',
    as: 'organization'
});

// Credential - User (Student)
User.hasMany(Credential, {
    foreignKey: 'studentId',
    as: 'credentials'
});
Credential.belongsTo(User, {
    foreignKey: 'studentId',
    as: 'student'
});

// Credential - Organization (University)
Organization.hasMany(Credential, {
    foreignKey: 'universityId',
    as: 'credentials'
});
Credential.belongsTo(Organization, {
    foreignKey: 'universityId',
    as: 'university'
});

// Credential - User (HEC Verifier)
Credential.belongsTo(User, {
    foreignKey: 'hecVerifiedBy',
    as: 'hecVerifier'
});

// Credential - User (Revoked By)
Credential.belongsTo(User, {
    foreignKey: 'revokedBy',
    as: 'revoker'
});

// AuditLog - User
User.hasMany(AuditLog, {
    foreignKey: 'userId',
    as: 'auditLogs'
});
AuditLog.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

// VerificationRequest - Credential
Credential.hasMany(VerificationRequest, {
    foreignKey: 'credentialId',
    as: 'verificationRequests'
});
VerificationRequest.belongsTo(Credential, {
    foreignKey: 'credentialId',
    as: 'credential'
});

// VerificationRequest - User
User.hasMany(VerificationRequest, {
    foreignKey: 'requesterId',
    as: 'verificationRequests'
});
VerificationRequest.belongsTo(User, {
    foreignKey: 'requesterId',
    as: 'requester'
});

// ===========================================
// University ERP Models (Read-Only)
// ===========================================

// These models map to the university's ERP database
// Used for fetching admission and academic data

const UniversityStudent = universityDB.define('UniversityStudent', {
    id: {
        type: require('sequelize').DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    studentId: {
        type: require('sequelize').DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        field: 'student_id'
    },
    firstName: {
        type: require('sequelize').DataTypes.STRING(100),
        field: 'first_name'
    },
    lastName: {
        type: require('sequelize').DataTypes.STRING(100),
        field: 'last_name'
    },
    cnic: {
        type: require('sequelize').DataTypes.STRING(15),
        allowNull: true
    },
    email: {
        type: require('sequelize').DataTypes.STRING(255)
    },
    dateOfBirth: {
        type: require('sequelize').DataTypes.DATE,
        field: 'date_of_birth'
    },
    fatherName: {
        type: require('sequelize').DataTypes.STRING(200),
        field: 'father_name'
    },
    admissionDate: {
        type: require('sequelize').DataTypes.DATE,
        field: 'admission_date'
    },
    programId: {
        type: require('sequelize').DataTypes.INTEGER,
        field: 'program_id'
    },
    departmentId: {
        type: require('sequelize').DataTypes.INTEGER,
        field: 'department_id'
    },
    status: {
        type: require('sequelize').DataTypes.STRING(20)
    }
}, {
    tableName: 'students',
    timestamps: false
});

const UniversityProgram = universityDB.define('UniversityProgram', {
    id: {
        type: require('sequelize').DataTypes.INTEGER,
        primaryKey: true
    },
    name: {
        type: require('sequelize').DataTypes.STRING(255)
    },
    code: {
        type: require('sequelize').DataTypes.STRING(20)
    },
    degreeType: {
        type: require('sequelize').DataTypes.STRING(20),
        field: 'degree_type'
    },
    requiredCredits: {
        type: require('sequelize').DataTypes.INTEGER,
        field: 'required_credits'
    },
    requiredCoreCourses: {
        type: require('sequelize').DataTypes.INTEGER,
        field: 'required_core_courses'
    },
    requiredElectives: {
        type: require('sequelize').DataTypes.INTEGER,
        field: 'required_electives'
    }
}, {
    tableName: 'programs',
    timestamps: false
});

const UniversityCourse = universityDB.define('UniversityCourse', {
    id: {
        type: require('sequelize').DataTypes.INTEGER,
        primaryKey: true
    },
    code: {
        type: require('sequelize').DataTypes.STRING(20)
    },
    name: {
        type: require('sequelize').DataTypes.STRING(255)
    },
    creditHours: {
        type: require('sequelize').DataTypes.INTEGER,
        field: 'credit_hours'
    },
    type: {
        type: require('sequelize').DataTypes.ENUM('core', 'elective', 'general')
    }
}, {
    tableName: 'courses',
    timestamps: false
});

const UniversityEnrollment = universityDB.define('UniversityEnrollment', {
    id: {
        type: require('sequelize').DataTypes.INTEGER,
        primaryKey: true
    },
    studentId: {
        type: require('sequelize').DataTypes.STRING(50),
        field: 'student_id'
    },
    courseId: {
        type: require('sequelize').DataTypes.INTEGER,
        field: 'course_id'
    },
    semester: {
        type: require('sequelize').DataTypes.STRING(20)
    },
    grade: {
        type: require('sequelize').DataTypes.STRING(5)
    },
    gradePoints: {
        type: require('sequelize').DataTypes.DECIMAL(3, 2),
        field: 'grade_points'
    },
    creditHours: {
        type: require('sequelize').DataTypes.INTEGER,
        field: 'credit_hours'
    },
    status: {
        type: require('sequelize').DataTypes.ENUM('enrolled', 'completed', 'failed', 'withdrawn')
    }
}, {
    tableName: 'enrollments',
    timestamps: false
});

module.exports = {
    sequelize,
    universityDB,
    User,
    Organization,
    Credential,
    AuditLog,
    VerificationRequest,
    // University ERP models
    UniversityStudent,
    UniversityProgram,
    UniversityCourse,
    UniversityEnrollment
};
