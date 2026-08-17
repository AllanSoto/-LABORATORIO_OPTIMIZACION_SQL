-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- View: dbo.vw_AdvisorPerformance
-- Description: Analytical view encapsulating advisor collection metrics
-- ============================================================================

USE NovaRecoveryDB;
GO

CREATE OR ALTER VIEW dbo.vw_AdvisorPerformance
AS
SELECT
    adv.id AS AdvisorId,
    adv.advisor_code AS AdvisorCode,
    adv.full_name AS AdvisorName,
    adv.team AS TeamName,
    COUNT(DISTINCT p.account_id) AS AccountsRecovered,
    COUNT(p.id) AS TotalPaymentsCount,
    ISNULL(SUM(p.amount), 0) AS TotalAmountRecovered,
    ISNULL(AVG(p.amount), 0) AS AveragePaymentAmount
FROM dbo.Advisors adv
LEFT JOIN dbo.Payments p ON adv.id = p.advisor_id
WHERE adv.active = 1
GROUP BY adv.id, adv.advisor_code, adv.full_name, adv.team;
GO
