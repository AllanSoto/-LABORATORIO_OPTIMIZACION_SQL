-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- Procedure: dbo.usp_GetPortfolioRecovery
-- Description: Analyzes recovery balances and collection rates per portfolio
-- ============================================================================

USE NovaRecoveryDB;
GO

CREATE OR ALTER PROCEDURE dbo.usp_GetPortfolioRecovery
    @CategoryId INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        c.name AS CategoryName,
        port.id AS PortfolioId,
        port.name AS PortfolioName,
        COUNT(DISTINCT acc.id) AS TotalAccounts,
        SUM(acc.balance) AS TotalCurrentBalance,
        ISNULL(SUM(pay.amount), 0) AS TotalRecoveredAmount,
        CAST(
            CASE WHEN SUM(acc.balance) > 0 
                 THEN (ISNULL(SUM(pay.amount), 0) / (SUM(acc.balance) + ISNULL(SUM(pay.amount), 0))) * 100 
                 ELSE 0 END 
            AS DECIMAL(5,2)
        ) AS RecoveryRatePct
    FROM dbo.Portfolios port
    INNER JOIN dbo.Categories c ON port.category_id = c.id
    INNER JOIN dbo.Accounts acc ON port.id = acc.portfolio_id
    LEFT JOIN dbo.Payments pay ON acc.id = pay.account_id
    WHERE (@CategoryId IS NULL OR c.id = @CategoryId)
    GROUP BY c.name, port.id, port.name
    ORDER BY TotalRecoveredAmount DESC;
END;
GO
