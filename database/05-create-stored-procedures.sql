-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: 05-create-stored-procedures.sql
-- Description: Core analytical and operational stored procedures with error handling
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

-- 1. usp_GetAdvisorPerformance
CREATE OR ALTER PROCEDURE dbo.usp_GetAdvisorPerformance
    @StartDate DATE,
    @EndDate DATE,
    @AdvisorId INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ COMMITTED;

    BEGIN TRY
        SELECT
            adv.id AS AdvisorId,
            adv.advisor_code AS AdvisorCode,
            adv.full_name AS AdvisorName,
            adv.team AS Team,
            COUNT(DISTINCT p.account_id) AS RecoveredAccountsCount,
            COUNT(p.id) AS TotalTransactions,
            SUM(p.amount) AS TotalRecoveredAmount,
            AVG(p.amount) AS AvgPaymentAmount
        FROM dbo.Advisors adv WITH (NOLOCK)
        INNER JOIN dbo.Payments p WITH (NOLOCK) ON adv.id = p.advisor_id
        WHERE p.payment_date >= CAST(@StartDate AS DATETIME2)
          AND p.payment_date < DATEADD(DAY, 1, CAST(@EndDate AS DATETIME2))
          AND (@AdvisorId IS NULL OR adv.id = @AdvisorId)
        GROUP BY 
            adv.id, adv.advisor_code, adv.full_name, adv.team
        ORDER BY TotalRecoveredAmount DESC;
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        DECLARE @ErrorSeverity INT = ERROR_SEVERITY();
        DECLARE @ErrorState INT = ERROR_STATE();
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH
END;
GO

-- 2. usp_GetPortfolioRecovery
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

-- 3. usp_GetDailyRecovery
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

-- 4. usp_GetPendingPromises
CREATE OR ALTER PROCEDURE dbo.usp_GetPendingPromises
    @DueDateCutoff DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @DueDateCutoff IS NULL
        SET @DueDateCutoff = CAST(GETDATE() AS DATE);

    SELECT
        pr.id AS PromiseId,
        pr.account_id AS AccountId,
        acc.account_number AS AccountNumber,
        cust.full_name AS CustomerName,
        adv.full_name AS AdvisorName,
        pr.promise_date AS PromiseDate,
        pr.due_date AS DueDate,
        pr.promised_amount AS PromisedAmount,
        DATEDIFF(DAY, pr.due_date, GETDATE()) AS DaysOverdue
    FROM dbo.Promises pr
    INNER JOIN dbo.Accounts acc ON pr.account_id = acc.id
    INNER JOIN dbo.Customers cust ON acc.customer_id = cust.id
    INNER JOIN dbo.Advisors adv ON pr.advisor_id = adv.id
    WHERE pr.status = 'PENDING'
      AND pr.due_date <= @DueDateCutoff
    ORDER BY pr.due_date ASC, pr.promised_amount DESC;
END;
GO

-- 5. usp_GetCustomerHistory
CREATE OR ALTER PROCEDURE dbo.usp_GetCustomerHistory
    @CustomerCode VARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        cust.customer_code AS CustomerCode,
        cust.full_name AS CustomerName,
        acc.account_number AS AccountNumber,
        port.name AS Portfolio,
        acc.balance AS CurrentBalance,
        acc.status AS AccountStatus,
        (SELECT COUNT(*) FROM dbo.Interactions i WHERE i.account_id = acc.id) AS TotalInteractions,
        (SELECT ISNULL(SUM(amount), 0) FROM dbo.Payments p WHERE p.account_id = acc.id) AS TotalPaid
    FROM dbo.Customers cust
    INNER JOIN dbo.Accounts acc ON cust.id = acc.customer_id
    INNER JOIN dbo.Portfolios port ON acc.portfolio_id = port.id
    WHERE cust.customer_code = @CustomerCode;
END;
GO

PRINT 'Stored procedures compiled successfully.';
GO
