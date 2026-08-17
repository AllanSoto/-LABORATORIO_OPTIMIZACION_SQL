-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- Procedure: dbo.usp_GetPendingPromises
-- Description: Retrieves pending payment promises past SLA cutoff
-- ============================================================================

USE NovaRecoveryDB;
GO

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
