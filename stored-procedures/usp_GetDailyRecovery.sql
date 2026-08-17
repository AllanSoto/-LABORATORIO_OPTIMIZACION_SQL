-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- Procedure: dbo.usp_GetDailyRecovery
-- Description: Aggregates daily payment transaction volume and totals
-- ============================================================================

USE NovaRecoveryDB;
GO

CREATE OR ALTER PROCEDURE dbo.usp_GetDailyRecovery
    @StartDate DATE,
    @EndDate DATE
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        CAST(p.payment_date AS DATE) AS PaymentDate,
        COUNT(DISTINCT p.account_id) AS AccountsPaying,
        COUNT(p.id) AS TotalPayments,
        SUM(p.amount) AS DailyTotalAmount,
        AVG(p.amount) AS DailyAvgAmount
    FROM dbo.Payments p
    WHERE p.payment_date >= CAST(@StartDate AS DATETIME2)
      AND p.payment_date < DATEADD(DAY, 1, CAST(@EndDate AS DATETIME2))
    GROUP BY CAST(p.payment_date AS DATE)
    ORDER BY PaymentDate ASC;
END;
GO
