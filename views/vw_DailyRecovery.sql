-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- View: dbo.vw_DailyRecovery
-- Description: Aggregated view for daily payment collection reporting
-- ============================================================================

USE NovaRecoveryDB;
GO

CREATE OR ALTER VIEW dbo.vw_DailyRecovery
AS
SELECT
    CAST(p.payment_date AS DATE) AS PaymentDate,
    p.payment_method AS PaymentMethod,
    COUNT(DISTINCT p.account_id) AS UniqueAccountsPaying,
    COUNT(p.id) AS TotalTransactionVolume,
    SUM(p.amount) AS TotalDailyAmount,
    AVG(p.amount) AS AverageTransactionAmount
FROM dbo.Payments p
GROUP BY CAST(p.payment_date AS DATE), p.payment_method;
GO
