-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- View: dbo.vw_PortfolioRecovery
-- Description: View summarizing balance recovery progress across debt portfolios
-- ============================================================================

USE NovaRecoveryDB;
GO

CREATE OR ALTER VIEW dbo.vw_PortfolioRecovery
AS
SELECT
    cat.id AS CategoryId,
    cat.name AS CategoryName,
    port.id AS PortfolioId,
    port.portfolio_code AS PortfolioCode,
    port.name AS PortfolioName,
    COUNT(DISTINCT acc.id) AS AccountCount,
    SUM(acc.balance) AS TotalActiveBalance,
    ISNULL(SUM(pay.amount), 0) AS TotalRecoveredAmount,
    CAST(
        CASE WHEN (SUM(acc.balance) + ISNULL(SUM(pay.amount), 0)) > 0
             THEN (ISNULL(SUM(pay.amount), 0) / (SUM(acc.balance) + ISNULL(SUM(pay.amount), 0))) * 100
             ELSE 0 END
        AS DECIMAL(5,2)
    ) AS RecoveryPercentage
FROM dbo.Portfolios port
INNER JOIN dbo.Categories cat ON port.category_id = cat.id
LEFT JOIN dbo.Accounts acc ON port.id = acc.portfolio_id
LEFT JOIN dbo.Payments pay ON acc.id = pay.account_id
GROUP BY cat.id, cat.name, port.id, port.portfolio_code, port.name;
GO
