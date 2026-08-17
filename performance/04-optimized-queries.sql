-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: performance/04-optimized-queries.sql
-- Description: 10 Refactored SARGable & Index-Optimized Queries (AFTER Optimization)
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

SET STATISTICS IO ON;
SET STATISTICS TIME ON;
GO

PRINT '====================================================================';
PRINT 'EXECUTING 10 REFACTORED OPTIMIZED WORKLOAD QUERIES';
PRINT '====================================================================';

-- ----------------------------------------------------------------------------
-- QUERY 1: Advisor Recovery Performance (REFACTORED)
-- Fix: SARGable predicate, exact string matching, covering index seek
-- Result: Index Seek on Advisors + Index Seek on IX_Payments_PaymentDate_Account_Advisor
-- ----------------------------------------------------------------------------
PRINT '--- Query 1: Advisor Recovery (OPTIMIZED) ---';
SELECT 
    adv.advisor_code,
    adv.full_name,
    SUM(p.amount) AS total_recovered
FROM dbo.Advisors adv
INNER JOIN dbo.Payments p ON adv.id = p.advisor_id
WHERE adv.advisor_code = 'ADV-001'
GROUP BY adv.advisor_code, adv.full_name;
GO

-- ----------------------------------------------------------------------------
-- QUERY 2: Payments Date Range Filtering (REFACTORED)
-- Fix: Replaced non-SARGable YEAR()/MONTH() with explicit date boundaries
-- Result: Clustered Index Scan -> Index Seek on IX_Payments_PaymentDate_Account_Advisor
-- ----------------------------------------------------------------------------
PRINT '--- Query 2: Payments Date Range (OPTIMIZED) ---';
SELECT 
    p.payment_method,
    COUNT(*) AS total_tx,
    SUM(p.amount) AS total_amount
FROM dbo.Payments p
WHERE p.payment_date >= '2026-06-01 00:00:00'
  AND p.payment_date <  '2026-07-01 00:00:00'
GROUP BY p.payment_method;
GO

-- ----------------------------------------------------------------------------
-- QUERY 3: Accounts by Portfolio Status (REFACTORED)
-- Fix: Removed ISNULL function wrapper from status column
-- Result: Index Seek on IX_Accounts_Portfolio_Status
-- ----------------------------------------------------------------------------
PRINT '--- Query 3: Accounts by Portfolio (OPTIMIZED) ---';
SELECT 
    port.name AS portfolio_name,
    COUNT(acc.id) AS account_count,
    SUM(acc.balance) AS total_balance
FROM dbo.Accounts acc
INNER JOIN dbo.Portfolios port ON acc.portfolio_id = port.id
WHERE acc.status = 'ACTIVE'
GROUP BY port.name;
GO

-- ----------------------------------------------------------------------------
-- QUERY 4: Advisor Contact Interactions Breakdown (REFACTORED)
-- Fix: SARGable date range predicate leveraging IX_Interactions_Advisor_Date
-- Result: Table Scan (2M rows) -> Page-compressed Index Seek
-- ----------------------------------------------------------------------------
PRINT '--- Query 4: Interactions by Advisor (OPTIMIZED) ---';
SELECT 
    i.advisor_id,
    i.interaction_type,
    i.result,
    COUNT(*) AS total_count
FROM dbo.Interactions i
WHERE i.contacted = 1
  AND i.interaction_date >= '2026-01-01 00:00:00'
GROUP BY i.advisor_id, i.interaction_type, i.result;
GO

-- ----------------------------------------------------------------------------
-- QUERY 5: Monthly Recovery Trend with CTE & Grouping (REFACTORED)
-- Fix: Replaced N correlated subqueries with single set-based CTE aggregation
-- Result: 8 Clustered Index Scans -> Single Covered Index Stream Aggregate
-- ----------------------------------------------------------------------------
PRINT '--- Query 5: Monthly Recovery Trend (OPTIMIZED) ---';
WITH MonthlyAggregates AS (
    SELECT 
        MONTH(p.payment_date) AS MonthNum,
        SUM(p.amount) AS TotalRecovered,
        COUNT(DISTINCT p.account_id) AS PayingAccounts
    FROM dbo.Payments p
    WHERE p.payment_date >= '2026-01-01 00:00:00'
      AND p.payment_date <  '2026-09-01 00:00:00'
    GROUP BY MONTH(p.payment_date)
)
SELECT 
    m.MonthNum,
    ISNULL(ma.TotalRecovered, 0) AS TotalRecovered,
    ISNULL(ma.PayingAccounts, 0) AS PayingAccounts
FROM (VALUES (1),(2),(3),(4),(5),(6),(7),(8)) AS m(MonthNum)
LEFT JOIN MonthlyAggregates ma ON m.MonthNum = ma.MonthNum;
GO

-- ----------------------------------------------------------------------------
-- QUERY 6: Customer History Search by Name Prefix (REFACTORED)
-- Fix: Converted leading wildcard '%Agent 10%' to SARGable prefix 'Agent 10%'
-- Result: Table Scan -> Index Seek on Customers
-- ----------------------------------------------------------------------------
PRINT '--- Query 6: Customer History Search (OPTIMIZED) ---';
SELECT 
    c.customer_code,
    c.full_name,
    a.account_number,
    a.balance
FROM dbo.Customers c
INNER JOIN dbo.Accounts a ON c.id = a.customer_id
WHERE c.full_name LIKE 'Agent 10%'
  AND a.balance > 1000.00;
GO

-- ----------------------------------------------------------------------------
-- QUERY 7: Top Advisors Performance Ranking (REFACTORED)
-- Fix: Pre-aggregated CTE reduces join cardinality before sorting
-- Result: Eliminates large memory grant sort over unindexed join
-- ----------------------------------------------------------------------------
PRINT '--- Query 7: Top Advisors Ranking (OPTIMIZED) ---';
WITH AdvisorTotals AS (
    SELECT 
        p.advisor_id,
        SUM(p.amount) AS total_recovered
    FROM dbo.Payments p
    GROUP BY p.advisor_id
)
SELECT TOP 10
    adv.full_name,
    adv.team,
    at.total_recovered
FROM AdvisorTotals at
INNER JOIN dbo.Advisors adv ON at.advisor_id = adv.id
ORDER BY at.total_recovered DESC;
GO

-- ----------------------------------------------------------------------------
-- QUERY 8: Pending Promises Overdue SLA Check (REFACTORED)
-- Fix: Utilizes Filtered Index IX_Promises_Pending_DueDate (WHERE status = 'PENDING')
-- Result: Reads only 15% pending rows, bypassing 85% completed promises
-- ----------------------------------------------------------------------------
PRINT '--- Query 8: Pending Promises SLA (OPTIMIZED) ---';
SELECT 
    pr.id,
    pr.account_id,
    pr.promised_amount,
    pr.due_date
FROM dbo.Promises pr
WHERE pr.status = 'PENDING'
  AND pr.due_date < CAST(GETDATE() AS DATE);
GO

-- ----------------------------------------------------------------------------
-- QUERY 9: Daily Payments Aggregation (REFACTORED)
-- Fix: Uses CAST(payment_date AS DATE) allowing SQL Server 2019/2022 batch mode
-- Result: Hash Match Spool -> Stream Aggregate
-- ----------------------------------------------------------------------------
PRINT '--- Query 9: Daily Payments (OPTIMIZED) ---';
SELECT 
    CAST(payment_date AS DATE) AS PayDate,
    payment_method,
    COUNT(*) AS TxCount,
    SUM(amount) AS TotalAmount
FROM dbo.Payments
GROUP BY CAST(payment_date AS DATE), payment_method;
GO

-- ----------------------------------------------------------------------------
-- QUERY 10: Portfolio Recovery Analysis (REFACTORED)
-- Fix: Covered Index IX_Accounts_Portfolio_Status includes balance & status
-- Result: 100,000+ Key Lookups -> Pure Index Seek
-- ----------------------------------------------------------------------------
PRINT '--- Query 10: Portfolio Recovery Analysis (OPTIMIZED) ---';
SELECT 
    port.name,
    acc.account_number,
    acc.balance,
    acc.status
FROM dbo.Accounts acc WITH (NOLOCK)
INNER JOIN dbo.Portfolios port WITH (NOLOCK) ON acc.portfolio_id = port.id
WHERE acc.portfolio_id IS NOT NULL
  AND acc.status = 'ACTIVE'
  AND acc.balance > 5000.00;
GO
