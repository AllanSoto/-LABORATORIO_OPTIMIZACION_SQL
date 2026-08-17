-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: etl/transformation.sql
-- Description: Data cleansing, type casting, validation, and deduplication
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

-- Create transformation buffer table for cleansed payments
IF OBJECT_ID('staging.CleanedPayments', 'U') IS NOT NULL DROP TABLE staging.CleanedPayments;

CREATE TABLE staging.CleanedPayments (
    account_id BIGINT NOT NULL,
    advisor_id INT NOT NULL,
    payment_date DATETIME2(0) NOT NULL,
    amount DECIMAL(18,2) NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    batch_id UNIQUEIDENTIFIER NOT NULL
);
GO

-- Transformation Logic Procedure
CREATE OR ALTER PROCEDURE staging.usp_TransformStagingPayments
    @BatchId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    PRINT 'Starting transformation and data cleansing for batch ' + CAST(@BatchId AS VARCHAR(50));

    -- Cleanse, trim strings, validate types, and remove duplicates using CTE window function
    WITH CleansedAndDeduplicated AS (
        SELECT
            acc.id AS account_id,
            adv.id AS advisor_id,
            TRY_CONVERT(DATETIME2(0), LTRIM(RTRIM(sp.raw_payment_date))) AS payment_date,
            TRY_CONVERT(DECIMAL(18,2), LTRIM(RTRIM(sp.raw_amount))) AS amount,
            UPPER(LTRIM(RTRIM(sp.raw_payment_method))) AS payment_method,
            sp.batch_id,
            ROW_NUMBER() OVER (
                PARTITION BY sp.raw_account_number, sp.raw_payment_date, sp.raw_amount 
                ORDER BY sp.ingestion_time DESC
            ) AS RowNum
        FROM staging.Payments sp
        INNER JOIN dbo.Accounts acc ON UPPER(LTRIM(RTRIM(sp.raw_account_number))) = acc.account_number
        INNER JOIN dbo.Advisors adv ON UPPER(LTRIM(RTRIM(sp.raw_advisor_code))) = adv.advisor_code
        WHERE sp.batch_id = @BatchId
          AND TRY_CONVERT(DATETIME2(0), LTRIM(RTRIM(sp.raw_payment_date))) IS NOT NULL
          AND TRY_CONVERT(DECIMAL(18,2), LTRIM(RTRIM(sp.raw_amount))) > 0
    )
    INSERT INTO staging.CleanedPayments (account_id, advisor_id, payment_date, amount, payment_method, batch_id)
    SELECT
        account_id,
        advisor_id,
        payment_date,
        amount,
        CASE 
            WHEN payment_method IN ('BANK_TRANSFER', 'CREDIT_CARD', 'CASH', 'CHECK') THEN payment_method
            ELSE 'OTHER'
        END AS payment_method,
        batch_id
    FROM CleansedAndDeduplicated
    WHERE RowNum = 1;

    PRINT 'Transformation completed. Rows inserted into staging.CleanedPayments: ' + CAST(@@ROWCOUNT AS VARCHAR(10));
END;
GO
