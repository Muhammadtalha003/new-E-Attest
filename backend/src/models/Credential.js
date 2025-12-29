/**
 * Credential Model
 * 
 * Represents academic credentials stored with blockchain references.
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const { CREDENTIAL_STATUS, DEGREE_TYPES } = require('../config/constants');

const Credential = sequelize.define('Credential', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    credentialId: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        field: 'credential_id',
        comment: 'Public credential ID for verification'
    },
    studentId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'student_id',
        references: {
            model: 'users',
            key: 'id'
        }
    },
    universityId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'university_id',
        references: {
            model: 'organizations',
            key: 'id'
        }
    },
    studentRefId: {
        type: DataTypes.STRING(50),
        allowNull: false,
        field: 'student_ref_id',
        comment: 'Student reference from university ERP'
    },
    degreeType: {
        type: DataTypes.ENUM(...Object.values(DEGREE_TYPES)),
        allowNull: false,
        field: 'degree_type'
    },
    degreeName: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'degree_name',
        comment: 'e.g., Bachelor of Science in Computer Science'
    },
    major: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    admissionDate: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'admission_date'
    },
    graduationDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'graduation_date'
    },
    cgpa: {
        type: DataTypes.DECIMAL(3, 2),
        allowNull: true,
        validate: {
            min: 0,
            max: 4
        }
    },
    totalCreditHours: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'total_credit_hours'
    },
    
    // Hash values stored on blockchain
    admissionHash: {
        type: DataTypes.STRING(64),
        allowNull: true,
        field: 'admission_hash',
        comment: 'SHA-256 hash of admission data'
    },
    academicHash: {
        type: DataTypes.STRING(64),
        allowNull: true,
        field: 'academic_hash',
        comment: 'SHA-256 hash of complete academic record'
    },
    
    // Blockchain transaction references
    admissionTxId: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'admission_tx_id',
        comment: 'Blockchain transaction ID for admission'
    },
    academicTxId: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'academic_tx_id',
        comment: 'Blockchain transaction ID for academic record'
    },
    verificationTxId: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'verification_tx_id',
        comment: 'Blockchain transaction ID for HEC verification'
    },
    
    // Status tracking
    status: {
        type: DataTypes.ENUM(...Object.values(CREDENTIAL_STATUS)),
        defaultValue: CREDENTIAL_STATUS.PENDING,
        allowNull: false
    },
    validationStatus: {
        type: DataTypes.STRING(20),
        allowNull: true,
        field: 'validation_status'
    },
    validationDetails: {
        type: DataTypes.JSONB,
        allowNull: true,
        field: 'validation_details',
        comment: 'Detailed validation results'
    },
    
    // HEC verification
    hecVerifiedBy: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'hec_verified_by',
        references: {
            model: 'users',
            key: 'id'
        }
    },
    hecVerifiedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'hec_verified_at'
    },
    hecRemarks: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'hec_remarks'
    },
    
    // Revocation
    isRevoked: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_revoked'
    },
    revokedBy: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'revoked_by',
        references: {
            model: 'users',
            key: 'id'
        }
    },
    revokedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'revoked_at'
    },
    revocationReason: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'revocation_reason'
    },
    revocationTxId: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'revocation_tx_id'
    },
    
    // QR Code for verification
    qrCodeUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'qr_code_url'
    },
    
    // Metadata
    metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: 'Additional metadata'
    }
}, {
    tableName: 'credentials',
    indexes: [
        { fields: ['credential_id'] },
        { fields: ['student_id'] },
        { fields: ['university_id'] },
        { fields: ['status'] },
        { fields: ['student_ref_id'] }
    ]
});

module.exports = Credential;
