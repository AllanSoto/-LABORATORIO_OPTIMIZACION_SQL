-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: aggregations/01-daily-advisor-recovery.sql
-- Description: Materialized aggregate table and refresh procedure
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

-- 1. Create Aggregation Table
IF OBJECT_ID('dbo.DailyAdvisorRecovery', 'U') IS NOT NULL DROP TABLE dbo.DailyAdvisorRecovery;

CREATE TABLE dbo.DailyAdvisorRecovery (
    recovery_date DATE NOT NULL,
    advisor_id INT NOT NULL,
    total_accounts_recovered INT NOT NULL,
    assigned_balance DECIMAL(18,2) NOT NULL,
    recovered_amount DECIMAL(18,2) NOT NULL,
    recovery_rate DECIMAL(5,2) NOT NULL,
    last_updated DATETIME2(0) NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_DailyAdvisorRecovery PRIMARY KEY CLUSTERED (recovery_date ASC, advisor_id ASC)
);
GO

-- 2. Create Incremental Refresh Procedure
CREATE OR ALTER PROCEDURE dbo.usp_RefreshDailyAdvisorRecovery
    @TargetDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @TargetDate IS NULL
        SET @TargetDate = DATEADD(DAY, -1, CAST(GETDATE() AS DATE));

    PRINT 'Refreshing DailyAdvisorRecovery aggregate table for date: ' + CAST(@TargetDate AS VARCHAR(10));

    -- Upsert daily aggregate summary
    MERGE dbo.DailyAdvisorRecovery AS target
    USING (
        SELECT
            CAST(p.payment_date AS DATE) AS recovery_date,
            p.advisor_id,
            COUNT(DISTINCT p.account_id) AS total_accounts_recovered,
            ISNULL(SUM(a.assigned_balance), 0) AS assigned_balance,
            SUM(p.amount) AS recovered_amount,
            CAST(
                CASE WHEN SUM(a.assigned_balance) > 0 
                     THEN (SUM(p.amount) / SUM(a.assigned_balance)) * 100 
                     ELSE 0 END 
                AS DECIMAL(5,2)
            ) AS recovery_rate
        FROM dbo.Payments p WITH (NOLOCK)
        LEFT JOIN dbo.Assignments a WITH (NOLOCK) 
            ON p.account_id = a.account_id AND p.advisor_id = a.advisor_id
        WHERE p.payment_date >= CAST(@TargetDate AS DATETIME2)
          AND p.payment_date <  DATEADD(DAY, 1, CAST(@TargetDate AS DATETIME2))
        GROUP BY CAST(p.payment_date AS DATE), p.advisor_id
    ) AS source
    ON (target.recovery_date = source.recovery_date AND target.advisor_id = source.advisor_id)
    WHEN MATCHED THEN
        UPDATE SET
            target.total_accounts_recovered = source.total_accounts_recovered,
            target.assigned_balance = source.assigned_balance,
            target.recovered_amount = source.recovered_amount,
            target.recovery_rate = source.recovery_rate,
            target.last_updated = GETDATE()
    WHEN NOT MATCHED THEN
        INSERT (recovery_date, advisor_id, total_accounts_recovered, assigned_balance, recovered_amount, recovery_rate, last_updated)
        VALUES (source.recovery_date, source.advisor_id, source.total_accounts_recovered, source.assigned_balance, source.recovered_amount, source.recovery_rate, GETDATE());

    PRINT 'Materialized aggregate refreshed successfully.';
END;
GO
