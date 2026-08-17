-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: 06-seed-data.sql
-- Description: Master data seeder orchestrator for Nova Recovery Solutions
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

PRINT '====================================================================';
PRINT 'Starting Synthetic Enterprise Data Seeding for Nova Recovery Solutions';
PRINT 'Target Volume: 100k Customers, 250k Accounts, 2M Interactions, 800k Payments';
PRINT '====================================================================';

-- 1. Seed Lookup Categories
IF NOT EXISTS (SELECT 1 FROM dbo.Categories)
BEGIN
    INSERT INTO dbo.Categories (category_code, name, description) VALUES
    ('BANK', 'Banking & Cards', 'Credit cards, personal loans, overdraft lines'),
    ('TELECOM', 'Telecommunications', 'Mobile plans, fiber internet, television packages'),
    ('UTILITY', 'Utilities & Power', 'Electricity, gas, water commercial & residential'),
    ('RETAIL', 'Retail Store Credit', 'Store credit cards, buy-now-pay-later agreements'),
    ('AUTO', 'Automotive Finance', 'Auto loans, vehicle lease defaults'),
    ('HEALTH', 'Healthcare & Medical', 'Medical center & hospital overdue balances'),
    ('MORTGAGE', 'Mortgage & Real Estate', 'Residential mortgage second liens'),
    ('COMMERCIAL', 'Commercial B2B', 'Corporate trade receivables and vendor agreements');
    PRINT 'Inserted 8 Categories.';
END;

-- 2. Seed Advisors (50 Collectors across 4 operational teams)
IF NOT EXISTS (SELECT 1 FROM dbo.Advisors)
BEGIN
    WITH Numbers AS (
        SELECT TOP (50) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS n
        FROM sys.all_objects
    )
    INSERT INTO dbo.Advisors (advisor_code, full_name, team, active)
    SELECT
        'ADV-' + RIGHT('000' + CAST(n AS VARCHAR(3)), 3),
        N'Advisor Agent ' + CAST(n AS NVARCHAR(10)),
        CASE (n % 4)
            WHEN 0 THEN 'Alpha Debt Recovery'
            WHEN 1 THEN 'Bravo Field Ops'
            WHEN 2 THEN 'Charlie Legal Settlements'
            ELSE 'Delta Early Stage'
        END,
        1
    FROM Numbers;
    PRINT 'Inserted 50 Advisors.';
END;

-- 3. Seed Portfolios (30 Financial Portfolios)
IF NOT EXISTS (SELECT 1 FROM dbo.Portfolios)
BEGIN
    WITH Numbers AS (
        SELECT TOP (30) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS n
        FROM sys.all_objects
    )
    INSERT INTO dbo.Portfolios (portfolio_code, name, category_id)
    SELECT
        'PORT-' + RIGHT('00' + CAST(n AS VARCHAR(2)), 2),
        'Portfolio ' + CAST(n AS VARCHAR(2)) + ' - ' + 
        CASE (n % 8)
            WHEN 0 THEN 'Prime Recovery 2025'
            WHEN 1 THEN 'Charged-Off Telecom Q3'
            WHEN 2 THEN 'Auto Lease Defaults'
            WHEN 3 THEN 'Retail Credit Pool B'
            WHEN 4 THEN 'Utility Commercial Portfolio'
            WHEN 5 THEN 'Medical Bad Debt 2024'
            WHEN 6 THEN 'Secured Mortgage Default'
            ELSE 'SME Commercial Receivables'
        END,
        (n % 8) + 1
    FROM Numbers;
    PRINT 'Inserted 30 Portfolios.';
END;

PRINT 'Core lookup data seeded. Executing batch generator for transactional records...';
GO
