/**
 * VerificationRequest Model
 * 
 * Tracks third-party verification requests.
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const VerificationRequest = sequelize.define('VerificationRequest', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    credentialId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'credential_id',
        references: {
            model: 'credentials',
            key: 'id'
        }
    },
    requesterId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'requester_id',
        references: {
            model: 'users',
            key: 'id'
        },
        comment: 'User who made the request (if logged in)'
    },
    requesterEmail: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'requester_email'
    },
    requesterOrganization: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'requester_organization'
    },
    purpose: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    verificationResult: {
        type: DataTypes.JSONB,
        allowNull: true,
        field: 'verification_result'
    },
    ipAddress: {
        type: DataTypes.STRING(45),
        allowNull: true,
        field: 'ip_address'
    },
    userAgent: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'user_agent'
    }
}, {
    tableName: 'verification_requests',
    indexes: [
        { fields: ['credential_id'] },
        { fields: ['requester_email'] },
        { fields: ['created_at'] }
    ]
});

module.exports = VerificationRequest;
