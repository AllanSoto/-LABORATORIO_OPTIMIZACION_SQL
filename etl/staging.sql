-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: etl/staging.sql
-- Description: Staging tables for incoming raw enterprise feed batches
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

-- Create staging schema if not existing
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = N'staging')
    EXEC('CREATE SCHEMA staging AUTHORIZATION dbo;');
GO

-- 1. Staging Customers
IF OBJECT_ID('staging.Customers', 'U') IS NOT NULL DROP TABLE staging.Customers;
CREATE TABLE staging.Customers (
    raw_customer_code VARCHAR(50) NULL,
    raw_full_name NVARCHAR(200) NULL,
    raw_email VARCHAR(255) NULL,
    raw_phone VARCHAR(50) NULL,
    raw_created_at VARCHAR(50) NULL,
    batch_id UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    ingestion_time DATETIME2(0) NOT NULL DEFAULT GETDATE()
);

-- 2. Staging Accounts
IF OBJECT_ID('staging.Accounts', 'U') IS NOT NULL DROP TABLE staging.Accounts;
CREATE TABLE staging.Accounts (
    raw_account_number VARCHAR(50) NULL,
    raw_customer_code VARCHAR(50) NULL,
    raw_portfolio_code VARCHAR(50) NULL,
    raw_balance VARCHAR(50) NULL,
    raw_status VARCHAR(50) NULL,
    batch_id UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    ingestion_time DATETIME2(0) NOT NULL DEFAULT GETDATE()
);

-- 3. Staging Payments
IF OBJECT_ID('staging.Payments', 'U') IS NOT NULL DROP TABLE staging.Payments;
CREATE TABLE staging.Payments (
    raw_account_number VARCHAR(50) NULL,
    raw_advisor_code VARCHAR(50) NULL,
    raw_payment_date VARCHAR(50) NULL,
    raw_amount VARCHAR(50) NULL,
    raw_payment_method VARCHAR(50) NULL,
    batch_id UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    ingestion_time DATETIME2(0) NOT NULL DEFAULT GETDATE()
);

PRINT 'Staging layer tables initialized successfully.';
GO
