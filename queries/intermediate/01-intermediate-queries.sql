-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: queries/intermediate/01-intermediate-queries.sql
-- Description: Intermediate GROUP BY, HAVING, Subqueries, and GROUPING SETS
-- ============================================================================

USE NovaRecoveryDB;
GO

-- 1. High-Performing Portfolios with Total Recovery > $100,000
SELECT 
    port.name AS PortfolioName,
    cat.name AS CategoryName,
    COUNT(DISTINCT acc.id) AS AccountCount,
    SUM(acc.balance) AS TotalPortfolioBalance,
    SUM(p.amount) AS TotalRecovered
FROM dbo.Portfolios port
INNER JOIN dbo.Categories cat ON port.category_id = cat.id
INNER JOIN dbo.Accounts acc ON port.id = acc.portfolio_id
INNER JOIN dbo.Payments p ON acc.id = p.account_id
GROUP BY port.name, cat.name
HAVING SUM(p.amount) > 100000.00
ORDER BY TotalRecovered DESC;

-- 2. Multi-Dimensional Aggregation with GROUPING SETS
SELECT 
    adv.team AS TeamName,
    p.payment_method AS PaymentMethod,
    COUNT(*) AS TotalTransactions,
    SUM(p.amount) AS TotalAmount
FROM dbo.Payments p
INNER JOIN dbo.Advisors adv ON p.advisor_id = adv.id
GROUP BY GROUPING SETS (
    (adv.team, p.payment_method),
    (adv.team),
    (p.payment_method),
    ()
)
ORDER BY adv.team, p.payment_method;

-- 3. Accounts with Promises Kept vs Broken Ratio
SELECT 
    acc.account_number,
    SUM(CASE WHEN pr.status = 'KEPT' THEN 1 ELSE 0 END) AS KeptPromises,
    SUM(CASE WHEN pr.status = 'BROKEN' THEN 1 ELSE 0 END) AS BrokenPromises,
    SUM(pr.promised_amount) AS TotalPromisedAmount
FROM dbo.Accounts acc
INNER JOIN dbo.Promises pr ON acc.id = pr.account_id
GROUP BY acc.account_number
HAVING SUM(CASE WHEN pr.status = 'KEPT' THEN 1 ELSE 0 END) > 2
ORDER BY KeptPromises DESC;
GO
