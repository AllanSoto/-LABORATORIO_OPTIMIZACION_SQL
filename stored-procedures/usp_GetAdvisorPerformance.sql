-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- Procedure: dbo.usp_GetAdvisorPerformance
-- Description: Analyzes collection performance metrics by advisor and date range
-- ============================================================================

USE NovaRecoveryDB;
GO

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
