-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: 02-create-tables.sql
-- Description: Creates core OLTP tables for Nova Recovery Solutions
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

-- 1. Customers Table
IF OBJECT_ID('dbo.Customers', 'U') IS NOT NULL DROP TABLE dbo.Customers;
CREATE TABLE dbo.Customers (
    id INT IDENTITY(1,1) NOT NULL,
    customer_code VARCHAR(20) NOT NULL,
    full_name NVARCHAR(100) NOT NULL,
    email VARCHAR(100) NULL,
    phone VARCHAR(20) NULL,
    created_at DATETIME2(0) NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_Customers PRIMARY KEY CLUSTERED (id)
);

-- 2. Advisors Table
IF OBJECT_ID('dbo.Advisors', 'U') IS NOT NULL DROP TABLE dbo.Advisors;
CREATE TABLE dbo.Advisors (
    id INT IDENTITY(1,1) NOT NULL,
    advisor_code VARCHAR(20) NOT NULL,
    full_name NVARCHAR(100) NOT NULL,
    team NVARCHAR(50) NOT NULL,
    active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2(0) NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_Advisors PRIMARY KEY CLUSTERED (id)
);

-- 3. Categories Table
IF OBJECT_ID('dbo.Categories', 'U') IS NOT NULL DROP TABLE dbo.Categories;
CREATE TABLE dbo.Categories (
    id INT IDENTITY(1,1) NOT NULL,
    category_code VARCHAR(20) NOT NULL,
    name NVARCHAR(50) NOT NULL,
    description NVARCHAR(255) NULL,
    CONSTRAINT PK_Categories PRIMARY KEY CLUSTERED (id)
);

-- 4. Portfolios Table
IF OBJECT_ID('dbo.Portfolios', 'U') IS NOT NULL DROP TABLE dbo.Portfolios;
CREATE TABLE dbo.Portfolios (
    id INT IDENTITY(1,1) NOT NULL,
    portfolio_code VARCHAR(20) NOT NULL,
    name NVARCHAR(100) NOT NULL,
    category_id INT NOT NULL,
    created_at DATETIME2(0) NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_Portfolios PRIMARY KEY CLUSTERED (id)
);

-- 5. Accounts Table
IF OBJECT_ID('dbo.Accounts', 'U') IS NOT NULL DROP TABLE dbo.Accounts;
CREATE TABLE dbo.Accounts (
    id BIGINT IDENTITY(1,1) NOT NULL,
    account_number VARCHAR(30) NOT NULL,
    customer_id INT NOT NULL,
    portfolio_id INT NOT NULL,
    balance DECIMAL(18,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, SETTLED, CLOSED, LEGAL
    created_at DATETIME2(0) NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_Accounts PRIMARY KEY CLUSTERED (id)
);

-- 6. Assignments Table
IF OBJECT_ID('dbo.Assignments', 'U') IS NOT NULL DROP TABLE dbo.Assignments;
CREATE TABLE dbo.Assignments (
    id BIGINT IDENTITY(1,1) NOT NULL,
    account_id BIGINT NOT NULL,
    advisor_id INT NOT NULL,
    assignment_date DATE NOT NULL,
    assigned_balance DECIMAL(18,2) NOT NULL,
    CONSTRAINT PK_Assignments PRIMARY KEY CLUSTERED (id)
);

-- 7. Interactions Table
IF OBJECT_ID('dbo.Interactions', 'U') IS NOT NULL DROP TABLE dbo.Interactions;
CREATE TABLE dbo.Interactions (
    id BIGINT IDENTITY(1,1) NOT NULL,
    account_id BIGINT NOT NULL,
    advisor_id INT NOT NULL,
    interaction_date DATETIME2(0) NOT NULL,
    interaction_type VARCHAR(30) NOT NULL, -- CALL, SMS, EMAIL, FIELD_VISIT
    result VARCHAR(50) NOT NULL, -- PROMISE_KEPT, PROMISE_MADE, NO_ANSWER, REFUSED, WRONG_NUMBER
    contacted BIT NOT NULL DEFAULT 0,
    CONSTRAINT PK_Interactions PRIMARY KEY CLUSTERED (id)
);

-- 8. Payment Promises Table
IF OBJECT_ID('dbo.Promises', 'U') IS NOT NULL DROP TABLE dbo.Promises;
CREATE TABLE dbo.Promises (
    id BIGINT IDENTITY(1,1) NOT NULL,
    account_id BIGINT NOT NULL,
    advisor_id INT NOT NULL,
    promise_date DATE NOT NULL,
    due_date DATE NOT NULL,
    promised_amount DECIMAL(18,2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING, KEPT, BROKEN, CANCELLED
    CONSTRAINT PK_Promises PRIMARY KEY CLUSTERED (id)
);

-- 9. Payments Table
IF OBJECT_ID('dbo.Payments', 'U') IS NOT NULL DROP TABLE dbo.Payments;
CREATE TABLE dbo.Payments (
    id BIGINT IDENTITY(1,1) NOT NULL,
    account_id BIGINT NOT NULL,
    advisor_id INT NOT NULL,
    payment_date DATETIME2(0) NOT NULL,
    amount DECIMAL(18,2) NOT NULL,
    payment_method VARCHAR(30) NOT NULL, -- BANK_TRANSFER, CREDIT_CARD, CASH, CHECK
    CONSTRAINT PK_Payments PRIMARY KEY CLUSTERED (id)
);

PRINT 'All core tables created successfully.';
GO
