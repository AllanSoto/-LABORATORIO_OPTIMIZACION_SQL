-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: queries/basic/01-basic-queries.sql
-- Description: Basic T-SQL Filtering, Sorting, and Inner/Outer Joins
-- ============================================================================

USE NovaRecoveryDB;
GO

-- 1. Active Customers with Balances > $1,000
SELECT TOP 50
    c.customer_code,
    c.full_name,
    c.email,
    c.phone,
    a.account_number,
    a.balance
FROM dbo.Customers c
INNER JOIN dbo.Accounts a ON c.id = a.customer_id
WHERE a.status = 'ACTIVE'
  AND a.balance > 1000.00
ORDER BY a.balance DESC;

-- 2. Portfolios and Category Assignments
SELECT 
    p.portfolio_code,
    p.name AS portfolio_name,
    c.name AS category_name,
    c.description
FROM dbo.Portfolios p
INNER JOIN dbo.Categories c ON p.category_id = c.id
ORDER BY c.name, p.name;

-- 3. Payments made via Credit Card in 2026
SELECT TOP 100
    pay.id AS payment_id,
    acc.account_number,
    adv.full_name AS advisor_name,
    pay.payment_date,
    pay.amount
FROM dbo.Payments pay
INNER JOIN dbo.Accounts acc ON pay.account_id = acc.id
INNER JOIN dbo.Advisors adv ON pay.advisor_id = adv.id
WHERE pay.payment_method = 'CREDIT_CARD'
  AND pay.payment_date >= '2026-01-01'
  AND pay.payment_date < '2027-01-01'
ORDER BY pay.payment_date DESC;
GO
