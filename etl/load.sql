-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: etl/load.sql
-- Description: Idempotent MERGE and INSERT production load process
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

CREATE OR ALTER PROCEDURE staging.usp_LoadCleanedPaymentsToProduction
    @BatchId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;
    BEGIN TRY
        PRINT 'Executing production load for BatchId: ' + CAST(@BatchId AS VARCHAR(50));

        -- Load cleansed records into dbo.Payments
        INSERT INTO dbo.Payments (account_id, advisor_id, payment_date, amount, payment_method)
        SELECT
            cp.account_id,
            cp.advisor_id,
            cp.payment_date,
            cp.amount,
            cp.payment_method
        FROM staging.CleanedPayments cp
        WHERE cp.batch_id = @BatchId
          AND NOT EXISTS (
              SELECT 1 FROM dbo.Payments p 
              WHERE p.account_id = cp.account_id 
                AND p.payment_date = cp.payment_date
                AND p.amount = cp.amount
          );

        DECLARE @InsertedRows INT = @@ROWCOUNT;

        -- Update Account Balance on successful payments
        UPDATE acc
        SET acc.balance = CASE WHEN acc.balance - pay_totals.TotalPaid < 0 THEN 0 ELSE acc.balance - pay_totals.TotalPaid END,
            acc.status = CASE WHEN acc.balance - pay_totals.TotalPaid <= 0 THEN 'SETTLED' ELSE acc.status END
        FROM dbo.Accounts acc
        INNER JOIN (
            SELECT account_id, SUM(amount) AS TotalPaid
            FROM staging.CleanedPayments
            WHERE batch_id = @BatchId
            GROUP BY account_id
        ) pay_totals ON acc.id = pay_totals.account_id;

        -- Clean up staging buffer for completed batch
        DELETE FROM staging.Payments WHERE batch_id = @BatchId;
        DELETE FROM staging.CleanedPayments WHERE batch_id = @BatchId;

        COMMIT TRANSACTION;
        PRINT 'Production load successfully completed. Inserted rows: ' + CAST(@InsertedRows AS VARCHAR(10));
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0
            ROLLBACK TRANSACTION;

        DECLARE @ErrMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR('ETL Production Load Failed: %s', 16, 1, @ErrMessage);
    END CATCH
END;
GO
