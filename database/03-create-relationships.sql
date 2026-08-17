-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: 03-create-relationships.sql
-- Description: Foreign key constraints and referential integrity rules
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

-- 1. Portfolios -> Categories
ALTER TABLE dbo.Portfolios
    ADD CONSTRAINT FK_Portfolios_Categories 
    FOREIGN KEY (category_id) REFERENCES dbo.Categories (id);

-- 2. Accounts -> Customers
ALTER TABLE dbo.Accounts
    ADD CONSTRAINT FK_Accounts_Customers 
    FOREIGN KEY (customer_id) REFERENCES dbo.Customers (id);

-- 3. Accounts -> Portfolios
ALTER TABLE dbo.Accounts
    ADD CONSTRAINT FK_Accounts_Portfolios 
    FOREIGN KEY (portfolio_id) REFERENCES dbo.Portfolios (id);

-- 4. Assignments -> Accounts & Advisors
ALTER TABLE dbo.Assignments
    ADD CONSTRAINT FK_Assignments_Accounts 
    FOREIGN KEY (account_id) REFERENCES dbo.Accounts (id);

ALTER TABLE dbo.Assignments
    ADD CONSTRAINT FK_Assignments_Advisors 
    FOREIGN KEY (advisor_id) REFERENCES dbo.Advisors (id);

-- 5. Interactions -> Accounts & Advisors
ALTER TABLE dbo.Interactions
    ADD CONSTRAINT FK_Interactions_Accounts 
    FOREIGN KEY (account_id) REFERENCES dbo.Accounts (id);

ALTER TABLE dbo.Interactions
    ADD CONSTRAINT FK_Interactions_Advisors 
    FOREIGN KEY (advisor_id) REFERENCES dbo.Advisors (id);

-- 6. Promises -> Accounts & Advisors
ALTER TABLE dbo.Promises
    ADD CONSTRAINT FK_Promises_Accounts 
    FOREIGN KEY (account_id) REFERENCES dbo.Accounts (id);

ALTER TABLE dbo.Promises
    ADD CONSTRAINT FK_Promises_Advisors 
    FOREIGN KEY (advisor_id) REFERENCES dbo.Advisors (id);

-- 7. Payments -> Accounts & Advisors
ALTER TABLE dbo.Payments
    ADD CONSTRAINT FK_Payments_Accounts 
    FOREIGN KEY (account_id) REFERENCES dbo.Accounts (id);

ALTER TABLE dbo.Payments
    ADD CONSTRAINT FK_Payments_Advisors 
    FOREIGN KEY (advisor_id) REFERENCES dbo.Advisors (id);

-- Unique Business Keys
ALTER TABLE dbo.Customers ADD CONSTRAINT UQ_Customers_CustomerCode UNIQUE (customer_code);
ALTER TABLE dbo.Advisors ADD CONSTRAINT UQ_Advisors_AdvisorCode UNIQUE (advisor_code);
ALTER TABLE dbo.Categories ADD CONSTRAINT UQ_Categories_CategoryCode UNIQUE (category_code);
ALTER TABLE dbo.Portfolios ADD CONSTRAINT UQ_Portfolios_PortfolioCode UNIQUE (portfolio_code);
ALTER TABLE dbo.Accounts ADD CONSTRAINT UQ_Accounts_AccountNumber UNIQUE (account_number);

PRINT 'Foreign keys and unique constraints created successfully.';
GO
