-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: etl/data-quality-checks.sql
-- Description: Automated data quality, integrity, and anomaly detection checks
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

PRINT '====================================================================';
PRINT 'EXECUTING DATA QUALITY & INTEGRITY AUDIT';
PRINT '====================================================================';

-- Create table to log DQ execution results
IF OBJECT_ID('dbo.DataQualityLog', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DataQualityLog (
        LogId INT IDENTITY(1,1) PRIMARY KEY,
        CheckName VARCHAR(100) NOT NULL,
        Status VARCHAR(20) NOT NULL, -- PASS, FAIL, WARNING
        OrphanCount INT NOT NULL,
        Description NVARCHAR(500) NOT NULL,
        ExecutedAt DATETIME2(0) NOT NULL DEFAULT GETDATE()
    );
END;

-- Rule 1: Orphan Accounts (Accounts with invalid Customer ID)
INSERT INTO dbo.DataQualityLog (CheckName, Status, OrphanCount, Description)
SELECT 
    'Orphan Customer Accounts',
    CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'FAIL' END,
    COUNT(*),
    'Checks for account records referencing non-existent customer IDs'
FROM dbo.Accounts acc
LEFT JOIN dbo.Customers cust ON acc.customer_id = cust.id
WHERE cust.id IS NULL;

-- Rule 2: Negative Account Balances
INSERT INTO dbo.DataQualityLog (CheckName, Status, OrphanCount, Description)
SELECT 
    'Negative Account Balances',
    CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'WARNING' END,
    COUNT(*),
    'Checks for account records with balance < $0.00'
FROM dbo.Accounts
WHERE balance < 0;

-- Rule 3: Payments without Advisor Assignment
INSERT INTO dbo.DataQualityLog (CheckName, Status, OrphanCount, Description)
SELECT 
    'Unassigned Payments',
    CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'FAIL' END,
    COUNT(*),
    'Checks for payment records linked to inactive or non-existent advisors'
FROM dbo.Payments p
LEFT JOIN dbo.Advisors adv ON p.advisor_id = adv.id
WHERE adv.id IS NULL OR adv.active = 0;

-- Rule 4: Invalid Promise Dates (Due Date prior to Promise Date)
INSERT INTO dbo.DataQualityLog (CheckName, Status, OrphanCount, Description)
SELECT 
    'Inconsistent Promise Dates',
    CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'FAIL' END,
    COUNT(*),
    'Checks for promises where due_date < promise_date'
FROM dbo.Promises
WHERE due_date < promise_date;

-- Rule 5: Duplicate Customer Emails
INSERT INTO dbo.DataQualityLog (CheckName, Status, OrphanCount, Description)
SELECT 
    'Duplicate Customer Emails',
    CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'WARNING' END,
    COUNT(*),
    'Checks for customers sharing identical email addresses'
FROM (
    SELECT email FROM dbo.Customers 
    WHERE email IS NOT NULL 
    GROUP BY email HAVING COUNT(*) > 1
) dupes;

-- Output Data Quality Report Summary
SELECT 
    CheckName,
    Status,
    OrphanCount,
    Description,
    ExecutedAt
FROM dbo.DataQualityLog
ORDER BY LogId DESC;

PRINT 'Data Quality audit completed.';
GO
