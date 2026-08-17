-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- Procedure: dbo.usp_GetCustomerHistory
-- Description: Retrieves complete customer account, interaction, and payment history
-- ============================================================================

USE NovaRecoveryDB;
GO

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
