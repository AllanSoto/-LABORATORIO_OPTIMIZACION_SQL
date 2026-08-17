-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: queries/advanced/01-advanced-window-cte.sql
-- Description: Advanced CTEs, Window Functions, Moving Averages, and Rankings
-- ============================================================================

USE NovaRecoveryDB;
GO

-- 1. Advisor Collection Ranking & Cumulative Recovery Running Total
WITH DailyAdvisorTotals AS (
    SELECT 
        adv.id AS AdvisorId,
        adv.full_name AS AdvisorName,
        adv.team AS TeamName,
        CAST(p.payment_date AS DATE) AS PaymentDate,
        SUM(p.amount) AS DailyAmount
    FROM dbo.Advisors adv
    INNER JOIN dbo.Payments p ON adv.id = p.advisor_id
    WHERE p.payment_date >= '2026-06-01' AND p.payment_date < '2026-07-01'
    GROUP BY adv.id, adv.full_name, adv.team, CAST(p.payment_date AS DATE)
)
SELECT 
    AdvisorName,
    TeamName,
    PaymentDate,
    DailyAmount,
    -- Running Cumulative Total per Advisor
    SUM(DailyAmount) OVER (
        PARTITION BY AdvisorId 
        ORDER BY PaymentDate ASC 
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS CumulativeTotal,
    -- Team Rank by Daily Amount
    DENSE_RANK() OVER (
        PARTITION BY TeamName, PaymentDate 
        ORDER BY DailyAmount DESC
    ) AS TeamDailyRank
FROM DailyAdvisorTotals
ORDER BY TeamName, PaymentDate, TeamDailyRank;

-- 2. Month-over-Month Growth with LAG & LEAD
WITH MonthlyRecovery AS (
    SELECT 
        YEAR(p.payment_date) AS PayYear,
        MONTH(p.payment_date) AS PayMonth,
        SUM(p.amount) AS TotalRecovered
    FROM dbo.Payments p
    GROUP BY YEAR(p.payment_date), MONTH(p.payment_date)
)
SELECT 
    PayYear,
    PayMonth,
    TotalRecovered,
    LAG(TotalRecovered, 1) OVER (ORDER BY PayYear, PayMonth) AS PriorMonthRecovered,
    TotalRecovered - LAG(TotalRecovered, 1) OVER (ORDER BY PayYear, PayMonth) AS MonthOverMonthChange,
    CAST(
        ((TotalRecovered - LAG(TotalRecovered, 1) OVER (ORDER BY PayYear, PayMonth)) / 
        NULLIF(LAG(TotalRecovered, 1) OVER (ORDER BY PayYear, PayMonth), 0)) * 100 
        AS DECIMAL(5,2)
    ) AS GrowthPct
FROM MonthlyRecovery
ORDER BY PayYear, PayMonth;

-- 3. 7-Day Rolling Moving Average Recovery
WITH DailyTotals AS (
    SELECT 
        CAST(payment_date AS DATE) AS PayDate,
        SUM(amount) AS DailyAmount
    FROM dbo.Payments
    GROUP BY CAST(payment_date AS DATE)
)
SELECT 
    PayDate,
    DailyAmount,
    AVG(DailyAmount) OVER (
        ORDER BY PayDate 
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) AS Rolling7DayAvg
FROM DailyTotals
ORDER BY PayDate ASC;
GO
