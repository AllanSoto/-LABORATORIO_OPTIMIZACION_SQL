-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: performance/02-slow-queries.sql
-- Description: 10 Intentional Non-Optimized Queries (BEFORE Optimization)
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

SET STATISTICS IO ON;
SET STATISTICS TIME ON;
GO

PRINT '====================================================================';
PRINT 'EXECUTING 10 SLOW WORKLOAD QUERIES (BASELINE)';
PRINT '====================================================================';

-- ----------------------------------------------------------------------------
-- QUERY 1: Advisor Recovery Performance
-- Problem: Non-SARGable function on advisor_code + Implicit conversion
-- Plan Issue: Table Scan on Advisors and Clustered Index Scan on Payments
-- ----------------------------------------------------------------------------
PRINT '--- Query 1: Advisor Recovery ---';
SELECT 
    adv.advisor_code,
    adv.full_name,
    SUM(p.amount) AS total_recovered
FROM dbo.Advisors adv
INNER JOIN dbo.Payments p ON adv.id = p.advisor_id
WHERE UPPER(adv.advisor_code) = 'ADV-001'
GROUP BY adv.advisor_code, adv.full_name;
GO

-- ----------------------------------------------------------------------------
-- QUERY 2: Payments Date Range Filtering
-- Problem: Non-SARGable YEAR() function on payment_date preventing Index Seek
-- Plan Issue: Index Scan of 800,000 Payment rows
-- ----------------------------------------------------------------------------
PRINT '--- Query 2: Payments Date Range ---';
SELECT 
    p.payment_method,
    COUNT(*) AS total_tx,
    SUM(p.amount) AS total_amount
FROM dbo.Payments p
WHERE YEAR(p.payment_date) = 2026 AND MONTH(p.payment_date) = 6
GROUP BY p.payment_method;
GO

-- ----------------------------------------------------------------------------
-- QUERY 3: Accounts by Portfolio Status
-- Problem: Function wrapping column in WHERE + Unindexed Foreign Keys
-- Plan Issue: Clustered Index Scan on Accounts
-- ----------------------------------------------------------------------------
PRINT '--- Query 3: Accounts by Portfolio ---';
SELECT 
    port.name AS portfolio_name,
    COUNT(acc.id) AS account_count,
    SUM(acc.balance) AS total_balance
FROM dbo.Accounts acc
INNER JOIN dbo.Portfolios port ON acc.portfolio_id = port.id
WHERE ISNULL(acc.status, 'ACTIVE') = 'ACTIVE'
GROUP BY port.name;
GO

-- ----------------------------------------------------------------------------
-- QUERY 4: Advisor Contact Interactions Breakdown
-- Problem: Unindexed Filtered Search on 2M Interaction rows
-- Plan Issue: Clustered Index Scan on Interactions (2M rows)
-- ----------------------------------------------------------------------------
PRINT '--- Query 4: Interactions by Advisor ---';
SELECT 
    i.advisor_id,
    i.interaction_type,
    i.result,
    COUNT(*) AS total_count
FROM dbo.Interactions i
WHERE i.contacted = 1
  AND i.interaction_date >= '2026-01-01'
GROUP BY i.advisor_id, i.interaction_type, i.result;
GO

-- ----------------------------------------------------------------------------
-- QUERY 5: Monthly Recovery Trend with Correlated Subqueries
-- Problem: Correlated scalar subqueries executed N times per month
-- Plan Issue: Repeated Clustered Index Scans on Payments
-- ----------------------------------------------------------------------------
PRINT '--- Query 5: Monthly Recovery Trend ---';
SELECT 
    m.MonthNum,
    (SELECT SUM(amount) FROM dbo.Payments WHERE YEAR(payment_date) = 2026 AND MONTH(payment_date) = m.MonthNum) AS TotalRecovered,
    (SELECT COUNT(DISTINCT account_id) FROM dbo.Payments WHERE YEAR(payment_date) = 2026 AND MONTH(payment_date) = m.MonthNum) AS PayingAccounts
FROM (VALUES (1),(2),(3),(4),(5),(6),(7),(8)) AS m(MonthNum);
GO

-- ----------------------------------------------------------------------------
-- QUERY 6: Customer History Search by Name Wildcard
-- Problem: Leading wildcard LIKE '%Name%' prevents index usage
-- Plan Issue: Table Scan on Customers (100k rows)
-- ----------------------------------------------------------------------------
PRINT '--- Query 6: Customer History Search ---';
SELECT 
    c.customer_code,
    c.full_name,
    a.account_number,
    a.balance
FROM dbo.Customers c
INNER JOIN dbo.Accounts a ON c.id = a.customer_id
WHERE c.full_name LIKE '%Agent 10%'
  AND a.balance > 1000.00;
GO

-- ----------------------------------------------------------------------------
-- QUERY 7: Top Advisors Performance Ranking
-- Problem: High memory grant Sort operator over unindexed join
-- Plan Issue: Sort (Cost 45%) + Clustered Index Scan
-- ----------------------------------------------------------------------------
PRINT '--- Query 7: Top Advisors Ranking ---';
SELECT TOP 10
    adv.full_name,
    adv.team,
    SUM(p.amount) AS total_recovered
FROM dbo.Advisors adv
INNER JOIN dbo.Payments p ON adv.id = p.advisor_id
GROUP BY adv.full_name, adv.team
ORDER BY SUM(p.amount) DESC;
GO

-- ----------------------------------------------------------------------------
-- QUERY 8: Pending Promises Overdue SLA Check
-- Problem: Scanning 400,000 promise rows when only ~15% are PENDING
-- Plan Issue: Table Scan reading completed/cancelled promises unnecessarily
-- ----------------------------------------------------------------------------
PRINT '--- Query 8: Pending Promises SLA ---';
SELECT 
    pr.id,
    pr.account_id,
    pr.promised_amount,
    pr.due_date
FROM dbo.Promises pr
WHERE pr.status = 'PENDING'
  AND pr.due_date < GETDATE();
GO

-- ----------------------------------------------------------------------------
-- QUERY 9: Daily Payments Aggregation with Date Formatting
-- Problem: CONVERT/CAST on join columns causing spool & hash match
-- Plan Issue: Hash Match + Compute Scalar on 800,000 rows
-- ----------------------------------------------------------------------------
PRINT '--- Query 9: Daily Payments ---';
SELECT 
    CONVERT(VARCHAR(10), payment_date, 120) AS PayDate,
    payment_method,
    COUNT(*) AS TxCount,
    SUM(amount) AS TotalAmount
FROM dbo.Payments
GROUP BY CONVERT(VARCHAR(10), payment_date, 120), payment_method;
GO

-- ----------------------------------------------------------------------------
-- QUERY 10: Portfolio Recovery Analysis with Excessive Key Lookups
-- Problem: Non-covering index causing massive Key Lookups on Accounts table
-- Plan Issue: Index Seek + Nested Loops Key Lookup (100,000+ executions)
-- ----------------------------------------------------------------------------
PRINT '--- Query 10: Portfolio Recovery Analysis ---';
SELECT 
    port.name,
    acc.account_number,
    acc.balance,
    acc.status
FROM dbo.Accounts acc
INNER JOIN dbo.Portfolios port ON acc.portfolio_id = port.id
WHERE acc.balance > 5000.00
  AND acc.status = 'ACTIVE';
GO
