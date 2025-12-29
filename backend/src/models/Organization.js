/**
 * Organization Model
 * 
 * Represents universities and verification authorities (HEC).
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Organization = sequelize.define('Organization', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        comment: 'Unique organization code (e.g., UNI001, HEC)'
    },
    type: {
        type: DataTypes.ENUM('university', 'hec', 'other'),
        allowNull: false
    },
    mspId: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: 'msp_id',
        comment: 'Hyperledger Fabric MSP ID'
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    city: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    country: {
        type: DataTypes.STRING(100),
        allowNull: true,
        defaultValue: 'Pakistan'
    },
    contactEmail: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'contact_email',
        validate: {
            isEmail: true
        }
    },
    contactPhone: {
        type: DataTypes.STRING(20),
        allowNull: true,
        field: 'contact_phone'
    },
    website: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
            isUrl: true
        }
    },
    logoUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'logo_url'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        field: 'is_active'
    },
    erpApiEndpoint: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'erp_api_endpoint',
        comment: 'University ERP API endpoint for data fetching'
    },
    erpApiKey: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'erp_api_key',
        comment: 'Encrypted API key for ERP access'
    }
}, {
    tableName: 'organizations'
});

module.exports = Organization;
