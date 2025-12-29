/**
 * AuditLog Model
 * 
 * Tracks all system activities for compliance and debugging.
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AuditLog = sequelize.define('AuditLog', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'user_id',
        references: {
            model: 'users',
            key: 'id'
        }
    },
    action: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Action performed (e.g., LOGIN, CREATE_CREDENTIAL)'
    },
    entityType: {
        type: DataTypes.STRING(50),
        allowNull: true,
        field: 'entity_type',
        comment: 'Type of entity affected (e.g., Credential, User)'
    },
    entityId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'entity_id',
        comment: 'ID of the affected entity'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    oldValue: {
        type: DataTypes.JSONB,
        allowNull: true,
        field: 'old_value'
    },
    newValue: {
        type: DataTypes.JSONB,
        allowNull: true,
        field: 'new_value'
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
    },
    status: {
        type: DataTypes.ENUM('success', 'failure', 'pending'),
        defaultValue: 'success'
    },
    errorMessage: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'error_message'
    },
    metadata: {
        type: DataTypes.JSONB,
        allowNull: true
    }
}, {
    tableName: 'audit_logs',
    indexes: [
        { fields: ['user_id'] },
        { fields: ['action'] },
        { fields: ['entity_type', 'entity_id'] },
        { fields: ['created_at'] }
    ]
});

module.exports = AuditLog;
