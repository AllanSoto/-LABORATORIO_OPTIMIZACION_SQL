-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: 04-create-indexes.sql
-- Description: Optimized nonclustered, composite, covering, and filtered indexes
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

PRINT 'Creating production indexes for NovaRecoveryDB...';

-- ----------------------------------------------------------------------------
-- 1. Payments Indexes
-- ----------------------------------------------------------------------------

-- Covered Index for Date Range Recovery Aggregations (SARGable queries)
IF EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Payments_PaymentDate_Account_Advisor')
    DROP INDEX IX_Payments_PaymentDate_Account_Advisor ON dbo.Payments;

CREATE NONCLUSTERED INDEX IX_Payments_PaymentDate_Account_Advisor
ON dbo.Payments (payment_date ASC, advisor_id ASC)
INCLUDE (account_id, amount, payment_method)
WITH (FILLFACTOR = 90, DATA_COMPRESSION = PAGE);
GO

-- Index for Account-specific payment history lookups
IF EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Payments_Account_Date')
    DROP INDEX IX_Payments_Account_Date ON dbo.Payments;

CREATE NONCLUSTERED INDEX IX_Payments_Account_Date
ON dbo.Payments (account_id ASC, payment_date DESC)
INCLUDE (amount, advisor_id);
GO


-- ----------------------------------------------------------------------------
-- 2. Promises Indexes
-- ----------------------------------------------------------------------------

-- Filtered Index for Pending Promises (Significantly smaller footprint than full table index)
IF EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Promises_Pending_DueDate')
    DROP INDEX IX_Promises_Pending_DueDate ON dbo.Promises;

CREATE NONCLUSTERED INDEX IX_Promises_Pending_DueDate
ON dbo.Promises (due_date ASC, advisor_id ASC)
INCLUDE (account_id, promised_amount, promise_date)
WHERE status = 'PENDING';
GO

-- Index for Account Promises History
CREATE NONCLUSTERED INDEX IX_Promises_Account_Status
ON dbo.Promises (account_id ASC, status ASC)
INCLUDE (promised_amount, due_date);
GO


-- ----------------------------------------------------------------------------
-- 3. Interactions Indexes
-- ----------------------------------------------------------------------------

-- Composite Index for Advisor Daily Interaction Metrics
IF EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Interactions_Advisor_Date')
    DROP INDEX IX_Interactions_Advisor_Date ON dbo.Interactions;

CREATE NONCLUSTERED INDEX IX_Interactions_Advisor_Date
ON dbo.Interactions (advisor_id ASC, interaction_date ASC)
INCLUDE (account_id, interaction_type, result, contacted)
WITH (DATA_COMPRESSION = PAGE);
GO

-- Account Interaction Timeline
CREATE NONCLUSTERED INDEX IX_Interactions_Account_Date
ON dbo.Interactions (account_id ASC, interaction_date DESC)
INCLUDE (advisor_id, interaction_type, result);
GO


-- ----------------------------------------------------------------------------
-- 4. Accounts & Assignments Indexes
-- ----------------------------------------------------------------------------

-- Accounts Portfolio & Status Filter
IF EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Accounts_Portfolio_Status')
    DROP INDEX IX_Accounts_Portfolio_Status ON dbo.Accounts;

CREATE NONCLUSTERED INDEX IX_Accounts_Portfolio_Status
ON dbo.Accounts (portfolio_id ASC, status ASC)
INCLUDE (customer_id, balance, created_at);
GO

-- Customer Accounts Lookup
CREATE NONCLUSTERED INDEX IX_Accounts_Customer
ON dbo.Accounts (customer_id ASC)
INCLUDE (account_number, portfolio_id, balance, status);
GO

-- Assignments Advisor Active Assignment Search
CREATE NONCLUSTERED INDEX IX_Assignments_Advisor_Date
ON dbo.Assignments (advisor_id ASC, assignment_date DESC)
INCLUDE (account_id, assigned_balance);
GO

PRINT 'Index deployment completed successfully.';
GO
