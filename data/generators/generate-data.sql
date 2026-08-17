-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: data/generators/generate-data.sql
-- Description: Set-based T-SQL high-performance data generator
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

SET NOCOUNT ON;
GO

PRINT 'Starting set-based batch generation...';

-- 1. Batch Seed Customers (100,000 Customers)
IF (SELECT COUNT(*) FROM dbo.Customers) < 100000
BEGIN
    PRINT 'Generating Customers (100,000)...';
    
    WITH 
    E1(N) AS (SELECT 1 FROM (VALUES (1),(1),(1),(1),(1),(1),(1),(1),(1),(1)) t(N)),
    E2(N) AS (SELECT 1 FROM E1 a CROSS JOIN E1 b),
    E4(N) AS (SELECT 1 FROM E2 a CROSS JOIN E2 b),
    Tally(N) AS (SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) FROM E4)
    
    INSERT INTO dbo.Customers (customer_code, full_name, email, phone, created_at)
    SELECT TOP (100000)
        'CUST-' + RIGHT('000000' + CAST(N AS VARCHAR(6)), 6),
        N'Customer Name ' + CAST(N AS NVARCHAR(10)),
        'customer' + CAST(N AS VARCHAR(10)) + '@example-domain.com',
        '+1555' + RIGHT('0000000' + CAST(N AS VARCHAR(7)), 7),
        DATEADD(DAY, -ABS(CHECKSUM(NEWID())) % 1095, '2026-01-01')
    FROM Tally;

    PRINT 'Customers generated successfully.';
END;

-- 2. Batch Seed Accounts (250,000 Accounts)
IF (SELECT COUNT(*) FROM dbo.Accounts) < 250000
BEGIN
    PRINT 'Generating Accounts (250,000)...';

    WITH 
    E1(N) AS (SELECT 1 FROM (VALUES (1),(1),(1),(1),(1),(1),(1),(1),(1),(1)) t(N)),
    E2(N) AS (SELECT 1 FROM E1 a CROSS JOIN E1 b),
    E4(N) AS (SELECT 1 FROM E2 a CROSS JOIN E2 b),
    Tally(N) AS (SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) FROM E4)

    INSERT INTO dbo.Accounts (account_number, customer_id, portfolio_id, balance, status, created_at)
    SELECT TOP (250000)
        'ACC-' + RIGHT('0000000' + CAST(N AS VARCHAR(7)), 7),
        (ABS(CHECKSUM(NEWID())) % 100000) + 1,
        (ABS(CHECKSUM(NEWID())) % 30) + 1,
        CAST((ABS(CHECKSUM(NEWID())) % 25000) + 150.50 AS DECIMAL(18,2)),
        CASE (ABS(CHECKSUM(NEWID())) % 10)
            WHEN 0 THEN 'SETTLED'
            WHEN 1 THEN 'CLOSED'
            WHEN 2 THEN 'LEGAL'
            ELSE 'ACTIVE'
        END,
        DATEADD(DAY, -ABS(CHECKSUM(NEWID())) % 1000, '2026-01-01')
    FROM Tally;

    PRINT 'Accounts generated successfully.';
END;

-- 3. Batch Seed Assignments (500,000 Assignments)
IF (SELECT COUNT(*) FROM dbo.Assignments) < 500000
BEGIN
    PRINT 'Generating Assignments (500,000)...';

    WITH 
    E1(N) AS (SELECT 1 FROM (VALUES (1),(1),(1),(1),(1),(1),(1),(1),(1),(1)) t(N)),
    E2(N) AS (SELECT 1 FROM E1 a CROSS JOIN E1 b),
    E4(N) AS (SELECT 1 FROM E2 a CROSS JOIN E2 b),
    Tally(N) AS (SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) FROM E4)

    INSERT INTO dbo.Assignments (account_id, advisor_id, assignment_date, assigned_balance)
    SELECT TOP (500000)
        (ABS(CHECKSUM(NEWID())) % 250000) + 1,
        (ABS(CHECKSUM(NEWID())) % 50) + 1,
        DATEADD(DAY, -ABS(CHECKSUM(NEWID())) % 730, '2026-01-01'),
        CAST((ABS(CHECKSUM(NEWID())) % 20000) + 200.00 AS DECIMAL(18,2))
    FROM Tally;

    PRINT 'Assignments generated successfully.';
END;

-- 4. Batch Seed Interactions (2,000,000 Interactions)
IF (SELECT COUNT(*) FROM dbo.Interactions) < 2000000
BEGIN
    PRINT 'Generating Interactions (2,000,000 in batches of 500k)...';

    DECLARE @Batch INT = 1;
    WHILE @Batch <= 4
    BEGIN
        WITH 
        E1(N) AS (SELECT 1 FROM (VALUES (1),(1),(1),(1),(1),(1),(1),(1),(1),(1)) t(N)),
        E2(N) AS (SELECT 1 FROM E1 a CROSS JOIN E1 b),
        E4(N) AS (SELECT 1 FROM E2 a CROSS JOIN E2 b),
        Tally(N) AS (SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) FROM E4)

        INSERT INTO dbo.Interactions (account_id, advisor_id, interaction_date, interaction_type, result, contacted)
        SELECT TOP (500000)
            (ABS(CHECKSUM(NEWID())) % 250000) + 1,
            (ABS(CHECKSUM(NEWID())) % 50) + 1,
            DATEADD(MINUTE, -ABS(CHECKSUM(NEWID())) % 500000, '2026-08-01'),
            CASE (ABS(CHECKSUM(NEWID())) % 4)
                WHEN 0 THEN 'CALL'
                WHEN 1 THEN 'SMS'
                WHEN 2 THEN 'EMAIL'
                ELSE 'FIELD_VISIT'
            END,
            CASE (ABS(CHECKSUM(NEWID())) % 5)
                WHEN 0 THEN 'PROMISE_KEPT'
                WHEN 1 THEN 'PROMISE_MADE'
                WHEN 2 THEN 'NO_ANSWER'
                WHEN 3 THEN 'REFUSED'
                ELSE 'WRONG_NUMBER'
            END,
            CASE WHEN (ABS(CHECKSUM(NEWID())) % 5) IN (0,1,3) THEN 1 ELSE 0 END
        FROM Tally;

        PRINT 'Interactions batch ' + CAST(@Batch AS VARCHAR) + ' inserted.';
        SET @Batch = @Batch + 1;
    END;
END;

-- 5. Batch Seed Payment Promises (400,000 Promises)
IF (SELECT COUNT(*) FROM dbo.Promises) < 400000
BEGIN
    PRINT 'Generating Payment Promises (400,000)...';

    WITH 
    E1(N) AS (SELECT 1 FROM (VALUES (1),(1),(1),(1),(1),(1),(1),(1),(1),(1)) t(N)),
    E2(N) AS (SELECT 1 FROM E1 a CROSS JOIN E1 b),
    E4(N) AS (SELECT 1 FROM E2 a CROSS JOIN E2 b),
    Tally(N) AS (SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) FROM E4)

    INSERT INTO dbo.Promises (account_id, advisor_id, promise_date, due_date, promised_amount, status)
    SELECT TOP (400000)
        (ABS(CHECKSUM(NEWID())) % 250000) + 1,
        (ABS(CHECKSUM(NEWID())) % 50) + 1,
        DATEADD(DAY, -ABS(CHECKSUM(NEWID())) % 365, '2026-06-01'),
        DATEADD(DAY, (ABS(CHECKSUM(NEWID())) % 30) - 15, '2026-06-01'),
        CAST((ABS(CHECKSUM(NEWID())) % 3000) + 50.00 AS DECIMAL(18,2)),
        CASE (ABS(CHECKSUM(NEWID())) % 4)
            WHEN 0 THEN 'PENDING'
            WHEN 1 THEN 'KEPT'
            WHEN 2 THEN 'BROKEN'
            ELSE 'CANCELLED'
        END
    FROM Tally;

    PRINT 'Promises generated successfully.';
END;

-- 6. Batch Seed Payments (800,000 Payments)
IF (SELECT COUNT(*) FROM dbo.Payments) < 800000
BEGIN
    PRINT 'Generating Payments (800,000)...';

    WITH 
    E1(N) AS (SELECT 1 FROM (VALUES (1),(1),(1),(1),(1),(1),(1),(1),(1),(1)) t(N)),
    E2(N) AS (SELECT 1 FROM E1 a CROSS JOIN E1 b),
    E4(N) AS (SELECT 1 FROM E2 a CROSS JOIN E2 b),
    Tally(N) AS (SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) FROM E4)

    INSERT INTO dbo.Payments (account_id, advisor_id, payment_date, amount, payment_method)
    SELECT TOP (800000)
        (ABS(CHECKSUM(NEWID())) % 250000) + 1,
        (ABS(CHECKSUM(NEWID())) % 50) + 1,
        DATEADD(MINUTE, -ABS(CHECKSUM(NEWID())) % 500000, '2026-08-01'),
        CAST((ABS(CHECKSUM(NEWID())) % 5000) + 25.00 AS DECIMAL(18,2)),
        CASE (ABS(CHECKSUM(NEWID())) % 4)
            WHEN 0 THEN 'BANK_TRANSFER'
            WHEN 1 THEN 'CREDIT_CARD'
            WHEN 2 THEN 'CASH'
            ELSE 'CHECK'
        END
    FROM Tally;

    PRINT 'Payments generated successfully.';
END;

PRINT 'Synthetic data seeding completed successfully.';
GO
