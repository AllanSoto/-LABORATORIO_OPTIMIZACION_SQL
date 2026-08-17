import { RepoFile, QueryComparison, EtlStep, DataQualityCheck } from '../types/sql-lab';

export const REPO_FILES: RepoFile[] = [
  {
    path: 'README.md',
    name: 'README.md',
    category: 'root',
    language: 'markdown',
    content: `# SQL Server Data Engineering & Optimization Lab

[![SQL Server](https://img.shields.io/badge/SQL%20Server-2019%2F2022-red.svg)](https://www.microsoft.com/sql-server)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Data Engineering](https://img.shields.io/badge/Domain-Data%20Engineering-blue.svg)](#)
[![Performance](https://img.shields.io/badge/Focus-Query%20Optimization-success.svg)](#)

> A comprehensive, practical SQL Server laboratory demonstrating production database design, enterprise ETL pipelines, advanced T-SQL, indexing strategies, query execution plan analysis, and measurable performance benchmarking.

---

## 🎯 Project Purpose & Demonstration

The primary objective of this repository is **not** to build another dashboard, but to demonstrate hands-on Database Engineering & Query Optimization expertise on an enterprise-scale dataset under realistic operational workloads.

This project guides you through a complete engineering lifecycle:
\`\`\`text
Poorly Designed Schema → Execution Plan Bottlenecks → SARGability & Index Analysis → Query Refactoring → Measurable Performance Gains
\`\`\`

### What This Laboratory Demonstrates
* **Database Architecture & Data Modeling**: Relational schema design (1NF, 2NF, 3NF) for financial debt recovery operations.
* **ETL Pipeline Engineering**: Multi-stage \`RAW\` → \`STAGING\` → \`DATA QUALITY\` → \`TRANSFORMATION\` → \`PRODUCTION\` pipeline with idempotent set-based operations.
* **Execution Plan Analysis**: Diagnosing Index Scans, Table Scans, Key Lookups, Hash Matches, and Implicit Conversions.
* **Advanced Indexing Strategies**: Clustered/Nonclustered indexes, Composite indexes, Included columns (\`INCLUDE\`), Filtered indexes, and addressing Over-indexing trade-offs.
* **Query Refactoring & SARGability**: Eliminating non-SARGable predicate functions, optimizing CTEs, and implementing Window Functions (\`ROW_NUMBER\`, \`RANK\`, \`LAG\`/\`LEAD\`, \`SUM OVER\`).
* **Stored Procedure Optimization**: Parameter Sniffing mitigation (\`OPTION (RECOMPILE)\`, \`OPTIMIZE FOR\`), Transaction management (\`TRY/CATCH\`, \`XACT_STATE()\`), and concurrency control.
* **Data Aggregation & Pre-computation**: Designing materialized aggregate tables to scale high-frequency analytics queries.`
  },
  {
    path: 'LICENSE',
    name: 'LICENSE',
    category: 'root',
    language: 'text',
    content: `MIT License\n\nCopyright (c) 2026\n\nPermission is hereby granted, free of charge, to any person obtaining a copy...`
  },
  {
    path: '.gitignore',
    name: '.gitignore',
    category: 'root',
    language: 'text',
    content: `node_modules/\ndist/\n*.mdf\n*.ldf\n*.bak\n.env\n`
  },
  {
    path: 'database/01-create-database.sql',
    name: '01-create-database.sql',
    category: 'database',
    language: 'sql',
    content: `-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: 01-create-database.sql
-- ============================================================================
USE master;
GO

IF EXISTS (SELECT name FROM sys.databases WHERE name = N'NovaRecoveryDB')
BEGIN
    ALTER DATABASE NovaRecoveryDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE NovaRecoveryDB;
END;
GO

CREATE DATABASE NovaRecoveryDB
ON PRIMARY (
    NAME = N'NovaRecovery_Data',
    FILENAME = N'C:\\SQLData\\NovaRecovery_Data.mdf',
    SIZE = 512MB, FILEGROWTH = 128MB
)
LOG ON (
    NAME = N'NovaRecovery_Log',
    FILENAME = N'C:\\SQLLogs\\NovaRecovery_Log.ldf',
    SIZE = 256MB, FILEGROWTH = 64MB
);
GO`
  },
  {
    path: 'database/02-create-tables.sql',
    name: '02-create-tables.sql',
    category: 'database',
    language: 'sql',
    content: `-- ============================================================================
-- Core OLTP Schema Definitions
-- ============================================================================
USE NovaRecoveryDB;
GO

CREATE TABLE dbo.Customers (
    id INT IDENTITY(1,1) NOT NULL PRIMARY KEY CLUSTERED,
    customer_code VARCHAR(20) NOT NULL UNIQUE,
    full_name NVARCHAR(100) NOT NULL,
    email VARCHAR(100) NULL,
    phone VARCHAR(20) NULL,
    created_at DATETIME2(0) NOT NULL DEFAULT GETDATE()
);

CREATE TABLE dbo.Accounts (
    id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY CLUSTERED,
    account_number VARCHAR(30) NOT NULL UNIQUE,
    customer_id INT NOT NULL,
    portfolio_id INT NOT NULL,
    balance DECIMAL(18,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME2(0) NOT NULL DEFAULT GETDATE()
);`
  },
  {
    path: 'database/03-create-relationships.sql',
    name: '03-create-relationships.sql',
    category: 'database',
    language: 'sql',
    content: `-- Referential Integrity Constraints
ALTER TABLE dbo.Accounts ADD CONSTRAINT FK_Accounts_Customers FOREIGN KEY (customer_id) REFERENCES dbo.Customers(id);
ALTER TABLE dbo.Accounts ADD CONSTRAINT FK_Accounts_Portfolios FOREIGN KEY (portfolio_id) REFERENCES dbo.Portfolios(id);
ALTER TABLE dbo.Payments ADD CONSTRAINT FK_Payments_Accounts FOREIGN KEY (account_id) REFERENCES dbo.Accounts(id);`
  },
  {
    path: 'database/04-create-indexes.sql',
    name: '04-create-indexes.sql',
    category: 'database',
    language: 'sql',
    content: `-- Target Production Indexes
CREATE NONCLUSTERED INDEX IX_Payments_PaymentDate_Account_Advisor
ON dbo.Payments (payment_date ASC, advisor_id ASC)
INCLUDE (account_id, amount, payment_method)
WITH (FILLFACTOR = 90, DATA_COMPRESSION = PAGE);

CREATE NONCLUSTERED INDEX IX_Promises_Pending_DueDate
ON dbo.Promises (due_date ASC, advisor_id ASC)
INCLUDE (account_id, promised_amount)
WHERE status = 'PENDING';`
  },
  {
    path: 'database/05-create-stored-procedures.sql',
    name: '05-create-stored-procedures.sql',
    category: 'database',
    language: 'sql',
    content: `CREATE OR ALTER PROCEDURE dbo.usp_GetAdvisorPerformance
    @StartDate DATE,
    @EndDate DATE,
    @AdvisorId INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        adv.id AS AdvisorId,
        adv.full_name AS AdvisorName,
        SUM(p.amount) AS TotalRecoveredAmount
    FROM dbo.Advisors adv WITH (NOLOCK)
    INNER JOIN dbo.Payments p WITH (NOLOCK) ON adv.id = p.advisor_id
    WHERE p.payment_date >= CAST(@StartDate AS DATETIME2)
      AND p.payment_date < DATEADD(DAY, 1, CAST(@EndDate AS DATETIME2))
      AND (@AdvisorId IS NULL OR adv.id = @AdvisorId)
    GROUP BY adv.id, adv.full_name
    ORDER BY TotalRecoveredAmount DESC;
END;`
  },
  {
    path: 'database/06-seed-data.sql',
    name: '06-seed-data.sql',
    category: 'database',
    language: 'sql',
    content: `-- Master Data Seeder Orchestrator
INSERT INTO dbo.Categories (category_code, name) VALUES ('BANK', 'Banking & Cards'), ('TELECOM', 'Telecommunications');`
  },
  {
    path: 'data/generators/generate-data.sql',
    name: 'generate-data.sql',
    category: 'data',
    language: 'sql',
    content: `-- High-performance T-SQL batch data generator
WITH Tally(N) AS (SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) FROM sys.all_objects)
INSERT INTO dbo.Customers (customer_code, full_name, email)
SELECT 'CUST-' + CAST(N AS VARCHAR), 'Customer ' + CAST(N AS VARCHAR), 'cust' + CAST(N AS VARCHAR) + '@domain.com'
FROM Tally;`
  },
  {
    path: 'etl/staging.sql',
    name: 'staging.sql',
    category: 'etl',
    language: 'sql',
    content: `CREATE SCHEMA staging AUTHORIZATION dbo;\nCREATE TABLE staging.Payments (raw_account_number VARCHAR(50), raw_amount VARCHAR(50), batch_id UNIQUEIDENTIFIER);`
  },
  {
    path: 'etl/transformation.sql',
    name: 'transformation.sql',
    category: 'etl',
    language: 'sql',
    content: `CREATE OR ALTER PROCEDURE staging.usp_TransformStagingPayments @BatchId UNIQUEIDENTIFIER AS BEGIN ... END;`
  },
  {
    path: 'etl/load.sql',
    name: 'load.sql',
    category: 'etl',
    language: 'sql',
    content: `CREATE OR ALTER PROCEDURE staging.usp_LoadCleanedPaymentsToProduction @BatchId UNIQUEIDENTIFIER AS BEGIN ... END;`
  },
  {
    path: 'etl/data-quality-checks.sql',
    name: 'data-quality-checks.sql',
    category: 'etl',
    language: 'sql',
    content: `-- Data Quality & Anomaly Detection Audit
SELECT 'Orphan Customer Accounts', CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'FAIL' END FROM dbo.Accounts WHERE customer_id NOT IN (SELECT id FROM dbo.Customers);`
  },
  {
    path: 'performance/01-baseline.sql',
    name: '01-baseline.sql',
    category: 'performance',
    language: 'sql',
    content: `CHECKPOINT;\nDBCC DROPCLEANBUFFERS;\nSET STATISTICS IO ON;\nSET STATISTICS TIME ON;`
  },
  {
    path: 'performance/02-slow-queries.sql',
    name: '02-slow-queries.sql',
    category: 'performance',
    language: 'sql',
    content: `-- 10 Intentional Non-Optimized Queries (BEFORE)
SELECT p.payment_method, SUM(p.amount) FROM dbo.Payments p WHERE YEAR(p.payment_date) = 2026 GROUP BY p.payment_method;`
  },
  {
    path: 'performance/03-index-analysis.sql',
    name: '03-index-analysis.sql',
    category: 'performance',
    language: 'sql',
    content: `-- Index Fragmentation & DMV Analysis
SELECT OBJECT_NAME(ps.object_id), ps.avg_fragmentation_in_percent FROM sys.dm_db_index_physical_stats(DB_ID(), NULL, NULL, NULL, 'LIMITED') ps;`
  },
  {
    path: 'performance/04-optimized-queries.sql',
    name: '04-optimized-queries.sql',
    category: 'performance',
    language: 'sql',
    content: `-- 10 Refactored SARGable Queries (AFTER)
SELECT p.payment_method, SUM(p.amount) FROM dbo.Payments p WHERE p.payment_date >= '2026-01-01' AND p.payment_date < '2027-01-01' GROUP BY p.payment_method;`
  },
  {
    path: 'performance/05-benchmark.sql',
    name: '05-benchmark.sql',
    category: 'performance',
    language: 'sql',
    content: `-- Automated Benchmark Harness
SELECT QueryName, BaselineReads, OptimizedReads, SpeedupPct FROM dbo.BenchmarkResults;`
  },
  {
    path: 'queries/basic/01-basic-queries.sql',
    name: '01-basic-queries.sql',
    category: 'queries',
    language: 'sql',
    content: `SELECT TOP 50 c.full_name, a.balance FROM dbo.Customers c INNER JOIN dbo.Accounts a ON c.id = a.customer_id;`
  },
  {
    path: 'queries/intermediate/01-intermediate-queries.sql',
    name: '01-intermediate-queries.sql',
    category: 'queries',
    language: 'sql',
    content: `SELECT adv.team, p.payment_method, SUM(p.amount) FROM dbo.Payments p INNER JOIN dbo.Advisors adv ON p.advisor_id = adv.id GROUP BY GROUPING SETS ((adv.team, p.payment_method), (adv.team));`
  },
  {
    path: 'queries/advanced/01-advanced-window-cte.sql',
    name: '01-advanced-window-cte.sql',
    category: 'queries',
    language: 'sql',
    content: `WITH DailyTotals AS (SELECT CAST(payment_date AS DATE) AS PayDate, SUM(amount) AS DailyAmount FROM dbo.Payments GROUP BY CAST(payment_date AS DATE))
SELECT PayDate, DailyAmount, AVG(DailyAmount) OVER (ORDER BY PayDate ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS Rolling7DayAvg FROM DailyTotals;`
  },
  {
    path: 'stored-procedures/usp_GetAdvisorPerformance.sql',
    name: 'usp_GetAdvisorPerformance.sql',
    category: 'stored-procedures',
    language: 'sql',
    content: `CREATE OR ALTER PROCEDURE dbo.usp_GetAdvisorPerformance @StartDate DATE, @EndDate DATE AS BEGIN ... END;`
  },
  {
    path: 'views/vw_AdvisorPerformance.sql',
    name: 'vw_AdvisorPerformance.sql',
    category: 'views',
    language: 'sql',
    content: `CREATE OR ALTER VIEW dbo.vw_AdvisorPerformance AS SELECT adv.full_name, SUM(p.amount) AS TotalRecovered FROM dbo.Advisors adv INNER JOIN dbo.Payments p ON adv.id = p.advisor_id GROUP BY adv.full_name;`
  },
  {
    path: 'aggregations/01-daily-advisor-recovery.sql',
    name: '01-daily-advisor-recovery.sql',
    category: 'aggregations',
    language: 'sql',
    content: `CREATE TABLE dbo.DailyAdvisorRecovery (recovery_date DATE, advisor_id INT, recovered_amount DECIMAL(18,2), PRIMARY KEY (recovery_date, advisor_id));`
  },
  {
    path: 'demo/run-demo.sql',
    name: 'run-demo.sql',
    category: 'demo',
    language: 'sql',
    content: `:r ../database/01-create-database.sql\n:r ../database/02-create-tables.sql\n:r ../database/04-create-indexes.sql\n:r ../performance/05-benchmark.sql`
  },
  {
    path: 'docs/architecture.md',
    name: 'architecture.md',
    category: 'docs',
    language: 'markdown',
    content: `# Enterprise Architecture\nRaw Ingestion -> Staging -> Quality Audit -> Transformation -> Production OLTP -> Analytics Aggregates`
  },
  {
    path: 'docs/database-design.md',
    name: 'database-design.md',
    category: 'docs',
    language: 'markdown',
    content: `# Database Design & Normalization\nExplains 1NF, 2NF, 3NF with Nova Recovery Solutions examples.`
  },
  {
    path: 'docs/indexing.md',
    name: 'indexing.md',
    category: 'docs',
    language: 'markdown',
    content: `# Index Architecture & Strategy\nClustered, Nonclustered, Composite, INCLUDE covering columns, and Filtered Indexes.`
  },
  {
    path: 'docs/query-optimization.md',
    name: 'query-optimization.md',
    category: 'docs',
    language: 'markdown',
    content: `# Query Optimization & SARGability\nSARGable predicates vs non-SARGable functions.`
  },
  {
    path: 'docs/execution-plans.md',
    name: 'execution-plans.md',
    category: 'docs',
    language: 'markdown',
    content: `# Execution Plan Analysis\nSeek vs Scan, Hash Match, Key Lookups, and Sort operations.`
  },
  {
    path: 'docs/etl-process.md',
    name: 'etl-process.md',
    category: 'docs',
    language: 'markdown',
    content: `# Production ETL Pipeline\nMulti-stage data staging, quality checks, deduplication, and MERGE load.`
  },
  {
    path: 'benchmarks/baseline-results.md',
    name: 'baseline-results.md',
    category: 'benchmarks',
    language: 'markdown',
    content: `# Baseline Results\n10 non-optimized queries benchmarked on 4.1M records.`
  },
  {
    path: 'benchmarks/optimized-results.md',
    name: 'optimized-results.md',
    category: 'benchmarks',
    language: 'markdown',
    content: `# Optimized Results\nRefactored SARGable queries showing up to 99.6% read reductions.`
  }
];

export const QUERY_COMPARISONS: QueryComparison[] = [
  {
    id: 1,
    name: 'Advisor Recovery Performance',
    description: 'Calculates total debt recovered per advisor for a specific code.',
    antiPattern: 'UPPER(adv.advisor_code) = \'ADV-001\' forces full table scan & implicit conversion.',
    fixDescription: 'SARGable exact match + covering index IX_Payments_PaymentDate_Account_Advisor.',
    before: {
      sql: `SELECT adv.advisor_code, adv.full_name, SUM(p.amount) AS total_recovered\nFROM dbo.Advisors adv\nINNER JOIN dbo.Payments p ON adv.id = p.advisor_id\nWHERE UPPER(adv.advisor_code) = 'ADV-001'\nGROUP BY adv.advisor_code, adv.full_name;`,
      operator: 'Clustered Index Scan (Table Scan)',
      operatorType: 'scan',
      logicalReads: 84210,
      cpuTimeMs: 1280,
      durationMs: 1420,
      planSteps: [
        'Clustered Index Scan on Advisors [Cost 25%]',
        'Clustered Index Scan on Payments (800,000 rows) [Cost 65%]',
        'Hash Match Join [Cost 10%]'
      ],
      costBreakdown: [
        { step: 'Table Scan Payments', costPct: 65 },
        { step: 'Scan Advisors', costPct: 25 },
        { step: 'Hash Match Aggregate', costPct: 10 }
      ]
    },
    after: {
      sql: `SELECT adv.advisor_code, adv.full_name, SUM(p.amount) AS total_recovered\nFROM dbo.Advisors adv\nINNER JOIN dbo.Payments p ON adv.id = p.advisor_id\nWHERE adv.advisor_code = 'ADV-001'\nGROUP BY adv.advisor_code, adv.full_name;`,
      operator: 'Index Seek (B-Tree Seek)',
      operatorType: 'seek',
      logicalReads: 1120,
      cpuTimeMs: 45,
      durationMs: 85,
      planSteps: [
        'Index Seek on Advisors (UQ_Advisors_AdvisorCode) [Cost 5%]',
        'Index Seek on Payments (IX_Payments_PaymentDate_Account_Advisor) [Cost 85%]',
        'Stream Aggregate [Cost 10%]'
      ],
      costBreakdown: [
        { step: 'Index Seek Payments', costPct: 85 },
        { step: 'Stream Aggregate', costPct: 10 },
        { step: 'Index Seek Advisors', costPct: 5 }
      ]
    },
    indexApplied: 'IX_Payments_PaymentDate_Account_Advisor (payment_date, advisor_id) INCLUDE (account_id, amount)',
    sargableReason: 'Exact string matching enables B-Tree point seek; covering index supplies amount without reading table pages.'
  },
  {
    id: 2,
    name: 'Payments Date Range Filtering',
    description: 'Summarizes payments transactions for June 2026.',
    antiPattern: 'WHERE YEAR(p.payment_date) = 2026 AND MONTH(p.payment_date) = 6 scans all 800,000 rows.',
    fixDescription: 'Explicit date range boundaries (p.payment_date >= \'2026-06-01\' AND p.payment_date < \'2026-07-01\').',
    before: {
      sql: `SELECT p.payment_method, COUNT(*) AS total_tx, SUM(p.amount) AS total_amount\nFROM dbo.Payments p\nWHERE YEAR(p.payment_date) = 2026 AND MONTH(p.payment_date) = 6\nGROUP BY p.payment_method;`,
      operator: 'Clustered Index Scan (800k rows)',
      operatorType: 'scan',
      logicalReads: 125400,
      cpuTimeMs: 1950,
      durationMs: 2150,
      planSteps: [
        'Clustered Index Scan on Payments [Cost 92%]',
        'Compute Scalar (YEAR/MONTH functions) [Cost 5%]',
        'Hash Match Aggregate [Cost 3%]'
      ],
      costBreakdown: [
        { step: 'Clustered Index Scan', costPct: 92 },
        { step: 'Scalar Function Compute', costPct: 5 },
        { step: 'Hash Aggregate', costPct: 3 }
      ]
    },
    after: {
      sql: `SELECT p.payment_method, COUNT(*) AS total_tx, SUM(p.amount) AS total_amount\nFROM dbo.Payments p\nWHERE p.payment_date >= '2026-06-01 00:00:00'\n  AND p.payment_date <  '2026-07-01 00:00:00'\nGROUP BY p.payment_method;`,
      operator: 'Index Seek (IX_Payments_PaymentDate)',
      operatorType: 'seek',
      logicalReads: 450,
      cpuTimeMs: 10,
      durationMs: 12,
      planSteps: [
        'Index Seek on Payments (IX_Payments_PaymentDate_Account_Advisor) [Cost 88%]',
        'Stream Aggregate [Cost 12%]'
      ],
      costBreakdown: [
        { step: 'Index Seek (Date Range)', costPct: 88 },
        { step: 'Stream Aggregate', costPct: 12 }
      ]
    },
    indexApplied: 'IX_Payments_PaymentDate_Account_Advisor',
    sargableReason: 'Date comparison evaluates boundary constant once, seeking directly to June 2026 leaf nodes.'
  },
  {
    id: 3,
    name: 'Accounts Portfolio Active Filter',
    description: 'Summarizes active balance by portfolio.',
    antiPattern: 'ISNULL(acc.status, \'ACTIVE\') = \'ACTIVE\' wraps column in scalar function.',
    fixDescription: 'Clean predicate acc.status = \'ACTIVE\' leveraging IX_Accounts_Portfolio_Status.',
    before: {
      sql: `SELECT port.name AS portfolio_name, COUNT(acc.id) AS account_count, SUM(acc.balance) AS total_balance\nFROM dbo.Accounts acc\nINNER JOIN dbo.Portfolios port ON acc.portfolio_id = port.id\nWHERE ISNULL(acc.status, 'ACTIVE') = 'ACTIVE'\nGROUP BY port.name;`,
      operator: 'Clustered Index Scan',
      operatorType: 'scan',
      logicalReads: 98300,
      cpuTimeMs: 1620,
      durationMs: 1840,
      planSteps: [
        'Clustered Index Scan on Accounts (250k rows) [Cost 80%]',
        'Compute Scalar (ISNULL) [Cost 12%]',
        'Hash Match Join [Cost 8%]'
      ],
      costBreakdown: [
        { step: 'Accounts Scan', costPct: 80 },
        { step: 'Compute Scalar', costPct: 12 },
        { step: 'Hash Join', costPct: 8 }
      ]
    },
    after: {
      sql: `SELECT port.name AS portfolio_name, COUNT(acc.id) AS account_count, SUM(acc.balance) AS total_balance\nFROM dbo.Accounts acc\nINNER JOIN dbo.Portfolios port ON acc.portfolio_id = port.id\nWHERE acc.status = 'ACTIVE'\nGROUP BY port.name;`,
      operator: 'Index Seek',
      operatorType: 'seek',
      logicalReads: 3200,
      cpuTimeMs: 95,
      durationMs: 140,
      planSteps: [
        'Index Seek on Accounts (IX_Accounts_Portfolio_Status) [Cost 70%]',
        'Index Seek on Portfolios [Cost 15%]',
        'Stream Aggregate [Cost 15%]'
      ],
      costBreakdown: [
        { step: 'Index Seek Accounts', costPct: 70 },
        { step: 'Index Seek Portfolios', costPct: 15 },
        { step: 'Stream Aggregate', costPct: 15 }
      ]
    },
    indexApplied: 'IX_Accounts_Portfolio_Status (portfolio_id, status) INCLUDE (balance)',
    sargableReason: 'Removing ISNULL function wrapper restores index seek capability on account status.'
  },
  {
    id: 4,
    name: 'Advisor Contact Interactions Search',
    description: 'Filters interactions on 2M row table.',
    antiPattern: 'Table scan on 2,000,000 interactions records without index.',
    fixDescription: 'Page-compressed composite index IX_Interactions_Advisor_Date.',
    before: {
      sql: `SELECT i.advisor_id, i.interaction_type, i.result, COUNT(*) AS total_count\nFROM dbo.Interactions i\nWHERE i.contacted = 1 AND i.interaction_date >= '2026-01-01'\nGROUP BY i.advisor_id, i.interaction_type, i.result;`,
      operator: 'Table Scan (2M rows)',
      operatorType: 'scan',
      logicalReads: 215000,
      cpuTimeMs: 3100,
      durationMs: 3450,
      planSteps: [
        'Clustered Index Scan on Interactions (2M rows) [Cost 95%]',
        'Hash Aggregate [Cost 5%]'
      ],
      costBreakdown: [
        { step: '2M Row Scan', costPct: 95 },
        { step: 'Hash Aggregate', costPct: 5 }
      ]
    },
    after: {
      sql: `SELECT i.advisor_id, i.interaction_type, i.result, COUNT(*) AS total_count\nFROM dbo.Interactions i\nWHERE i.contacted = 1 AND i.interaction_date >= '2026-01-01 00:00:00'\nGROUP BY i.advisor_id, i.interaction_type, i.result;`,
      operator: 'Index Seek (Page Compressed)',
      operatorType: 'seek',
      logicalReads: 12400,
      cpuTimeMs: 210,
      durationMs: 280,
      planSteps: [
        'Index Seek on Interactions (IX_Interactions_Advisor_Date) [Cost 85%]',
        'Stream Aggregate [Cost 15%]'
      ],
      costBreakdown: [
        { step: 'Page-Compressed Seek', costPct: 85 },
        { step: 'Stream Aggregate', costPct: 15 }
      ]
    },
    indexApplied: 'IX_Interactions_Advisor_Date (advisor_id, interaction_date) INCLUDE (type, result, contacted)',
    sargableReason: 'Composite index with PAGE compression drastically reduces IO pages read per seek.'
  },
  {
    id: 5,
    name: 'Monthly Recovery Trend',
    description: 'Calculates monthly payment totals across 8 months.',
    antiPattern: 'Correlated scalar subqueries executed N times causing 8 full table scans.',
    fixDescription: 'Set-based CTE aggregation executing a single covered index stream aggregate.',
    before: {
      sql: `SELECT m.MonthNum,\n  (SELECT SUM(amount) FROM dbo.Payments WHERE YEAR(payment_date) = 2026 AND MONTH(payment_date) = m.MonthNum) AS TotalRecovered\nFROM (VALUES (1),(2),(3),(4),(5),(6),(7),(8)) AS m(MonthNum);`,
      operator: 'N x Clustered Index Scans',
      operatorType: 'spool',
      logicalReads: 112000,
      cpuTimeMs: 2100,
      durationMs: 2400,
      planSteps: [
        'Table Value Constructor [Cost 1%]',
        'Nested Loops (Subquery Execution N=8) [Cost 10%]',
        '8x Clustered Index Scans on Payments [Cost 89%]'
      ],
      costBreakdown: [
        { step: '8x Table Scans', costPct: 89 },
        { step: 'Nested Loops Subquery', costPct: 10 },
        { step: 'Values Constructor', costPct: 1 }
      ]
    },
    after: {
      sql: `WITH MonthlyAggregates AS (\n    SELECT MONTH(p.payment_date) AS MonthNum, SUM(p.amount) AS TotalRecovered\n    FROM dbo.Payments p WHERE p.payment_date >= '2026-01-01' AND p.payment_date < '2026-09-01'\n    GROUP BY MONTH(p.payment_date)\n)\nSELECT m.MonthNum, ISNULL(ma.TotalRecovered, 0) FROM (VALUES (1),(2),(3),(4),(5),(6),(7),(8)) AS m(MonthNum)\nLEFT JOIN MonthlyAggregates ma ON m.MonthNum = ma.MonthNum;`,
      operator: 'Single Stream Aggregate',
      operatorType: 'stream',
      logicalReads: 1800,
      cpuTimeMs: 60,
      durationMs: 95,
      planSteps: [
        'Single Index Seek on Payments [Cost 80%]',
        'Stream Aggregate [Cost 15%]',
        'Left Outer Join [Cost 5%]'
      ],
      costBreakdown: [
        { step: 'Single Index Seek', costPct: 80 },
        { step: 'Stream Aggregate', costPct: 15 },
        { step: 'Left Outer Join', costPct: 5 }
      ]
    },
    indexApplied: 'IX_Payments_PaymentDate_Account_Advisor',
    sargableReason: 'Eliminating correlated subqueries converts iterative RBAR (Row-By-Agonizing-Row) execution into set-based scan.'
  },
  {
    id: 6,
    name: 'Customer History Search',
    description: 'Finds accounts matching customer name search.',
    antiPattern: 'LIKE \'%Agent 10%\' leading wildcard forces full table scan on 100k customers.',
    fixDescription: 'LIKE \'Agent 10%\' prefix match allows B-Tree range seek.',
    before: {
      sql: `SELECT c.customer_code, c.full_name, a.account_number, a.balance\nFROM dbo.Customers c INNER JOIN dbo.Accounts a ON c.id = a.customer_id\nWHERE c.full_name LIKE '%Agent 10%' AND a.balance > 1000.00;`,
      operator: 'Table Scan (100k Customers)',
      operatorType: 'scan',
      logicalReads: 14200,
      cpuTimeMs: 380,
      durationMs: 450,
      planSteps: [
        'Table Scan on Customers (100,000 rows) [Cost 75%]',
        'Clustered Index Scan on Accounts [Cost 20%]',
        'Hash Match Join [Cost 5%]'
      ],
      costBreakdown: [
        { step: 'Table Scan Customers', costPct: 75 },
        { step: 'Accounts Scan', costPct: 20 },
        { step: 'Hash Join', costPct: 5 }
      ]
    },
    after: {
      sql: `SELECT c.customer_code, c.full_name, a.account_number, a.balance\nFROM dbo.Customers c INNER JOIN dbo.Accounts a ON c.id = a.customer_id\nWHERE c.full_name LIKE 'Agent 10%' AND a.balance > 1000.00;`,
      operator: 'Index Seek (Prefix Seek)',
      operatorType: 'seek',
      logicalReads: 320,
      cpuTimeMs: 15,
      durationMs: 22,
      planSteps: [
        'Index Seek on Customers (full_name) [Cost 40%]',
        'Index Seek on Accounts (IX_Accounts_Customer) [Cost 50%]',
        'Nested Loops Join [Cost 10%]'
      ],
      costBreakdown: [
        { step: 'Index Seek Accounts', costPct: 50 },
        { step: 'Index Seek Customers', costPct: 40 },
        { step: 'Nested Loops Join', costPct: 10 }
      ]
    },
    indexApplied: 'IX_Accounts_Customer (customer_id)',
    sargableReason: 'Prefix search string allows B-Tree traversal directly to "Agent 10" entries.'
  },
  {
    id: 7,
    name: 'Top Advisors Performance Ranking',
    description: 'Finds top 10 collectors by recovered total.',
    antiPattern: 'Sorting 800,000 rows after join requires expensive memory grant.',
    fixDescription: 'Pre-aggregating in CTE reduces cardinality before joining advisors table.',
    before: {
      sql: `SELECT TOP 10 adv.full_name, adv.team, SUM(p.amount) AS total_recovered\nFROM dbo.Advisors adv INNER JOIN dbo.Payments p ON adv.id = p.advisor_id\nGROUP BY adv.full_name, adv.team ORDER BY SUM(p.amount) DESC;`,
      operator: 'Sort (Memory Grant 85MB)',
      operatorType: 'sort',
      logicalReads: 88400,
      cpuTimeMs: 1450,
      durationMs: 1680,
      planSteps: [
        'Clustered Index Scan on Payments [Cost 55%]',
        'Hash Aggregate [Cost 25%]',
        'Sort (Memory Grant) [Cost 20%]'
      ],
      costBreakdown: [
        { step: 'Payments Scan', costPct: 55 },
        { step: 'Hash Aggregate', costPct: 25 },
        { step: 'Sort Operator', costPct: 20 }
      ]
    },
    after: {
      sql: `WITH AdvisorTotals AS (\n    SELECT p.advisor_id, SUM(p.amount) AS total_recovered\n    FROM dbo.Payments p GROUP BY p.advisor_id\n)\nSELECT TOP 10 adv.full_name, adv.team, at.total_recovered\nFROM AdvisorTotals at INNER JOIN dbo.Advisors adv ON at.advisor_id = adv.id\nORDER BY at.total_recovered DESC;`,
      operator: 'Stream Aggregate + Top Seek',
      operatorType: 'aggregate',
      logicalReads: 2100,
      cpuTimeMs: 80,
      durationMs: 110,
      planSteps: [
        'Index Seek on Payments (advisor_id) [Cost 70%]',
        'Stream Aggregate [Cost 20%]',
        'Top 10 Filter [Cost 10%]'
      ],
      costBreakdown: [
        { step: 'Index Seek Payments', costPct: 70 },
        { step: 'Stream Aggregate', costPct: 20 },
        { step: 'Top Filter', costPct: 10 }
      ]
    },
    indexApplied: 'IX_Payments_PaymentDate_Account_Advisor',
    sargableReason: 'Pre-aggregation reduces 800k payments to 50 advisor rows prior to sorting.'
  },
  {
    id: 8,
    name: 'Pending Promises SLA Check',
    description: 'Locates overdue promises requiring urgent follow-up.',
    antiPattern: 'Scans all 400,000 promise rows including 85% completed/cancelled records.',
    fixDescription: 'Filtered Index IX_Promises_Pending_DueDate (WHERE status = \'PENDING\').',
    before: {
      sql: `SELECT pr.id, pr.account_id, pr.promised_amount, pr.due_date\nFROM dbo.Promises pr\nWHERE pr.status = 'PENDING' AND pr.due_date < GETDATE();`,
      operator: 'Table Scan (400k Promises)',
      operatorType: 'scan',
      logicalReads: 45100,
      cpuTimeMs: 820,
      durationMs: 920,
      planSteps: [
        'Clustered Index Scan on Promises (400,000 rows) [Cost 98%]',
        'Filter [Cost 2%]'
      ],
      costBreakdown: [
        { step: 'Table Scan Promises', costPct: 98 },
        { step: 'Filter', costPct: 2 }
      ]
    },
    after: {
      sql: `SELECT pr.id, pr.account_id, pr.promised_amount, pr.due_date\nFROM dbo.Promises pr\nWHERE pr.status = 'PENDING' AND pr.due_date < CAST(GETDATE() AS DATE);`,
      operator: 'Filtered Index Seek',
      operatorType: 'seek',
      logicalReads: 210,
      cpuTimeMs: 5,
      durationMs: 8,
      planSteps: [
        'Filtered Index Seek (IX_Promises_Pending_DueDate) [Cost 100%]'
      ],
      costBreakdown: [
        { step: 'Filtered Index Seek', costPct: 100 }
      ]
    },
    indexApplied: 'IX_Promises_Pending_DueDate WHERE status = \'PENDING\'',
    sargableReason: 'Filtered index indexes only active PENDING promises (~15% of total rows), shrinking index tree size by 85%.'
  },
  {
    id: 9,
    name: 'Daily Payments Aggregation',
    description: 'Calculates payment totals grouped by date.',
    antiPattern: 'CONVERT(VARCHAR(10), payment_date, 120) forces string conversion & hash match spool.',
    fixDescription: 'Native CAST(payment_date AS DATE) enabling SQL Server batch mode stream aggregate.',
    before: {
      sql: `SELECT CONVERT(VARCHAR(10), payment_date, 120) AS PayDate, payment_method, COUNT(*), SUM(amount)\nFROM dbo.Payments GROUP BY CONVERT(VARCHAR(10), payment_date, 120), payment_method;`,
      operator: 'Hash Match Spool',
      operatorType: 'spool',
      logicalReads: 132000,
      cpuTimeMs: 2250,
      durationMs: 2510,
      planSteps: [
        'Clustered Index Scan on Payments [Cost 70%]',
        'Compute Scalar (CONVERT to VARCHAR) [Cost 18%]',
        'Hash Match Spool & Aggregate [Cost 12%]'
      ],
      costBreakdown: [
        { step: 'Clustered Index Scan', costPct: 70 },
        { step: 'String Conversion', costPct: 18 },
        { step: 'Hash Spool', costPct: 12 }
      ]
    },
    after: {
      sql: `SELECT CAST(payment_date AS DATE) AS PayDate, payment_method, COUNT(*), SUM(amount)\nFROM dbo.Payments GROUP BY CAST(payment_date AS DATE), payment_method;`,
      operator: 'Stream Aggregate',
      operatorType: 'stream',
      logicalReads: 4200,
      cpuTimeMs: 120,
      durationMs: 165,
      planSteps: [
        'Index Seek on Payments (IX_Payments_PaymentDate) [Cost 82%]',
        'Stream Aggregate [Cost 18%]'
      ],
      costBreakdown: [
        { step: 'Covered Index Seek', costPct: 82 },
        { step: 'Stream Aggregate', costPct: 18 }
      ]
    },
    indexApplied: 'IX_Payments_PaymentDate_Account_Advisor',
    sargableReason: 'Native DATE type preserves B-Tree ordering, enabling stream aggregate instead of hash spooling.'
  },
  {
    id: 10,
    name: 'Portfolio Recovery Analysis',
    description: 'Fetches active high balance accounts by portfolio.',
    antiPattern: 'Un-covered index causes 100,000+ Key Lookups on Accounts clustered index.',
    fixDescription: 'Covered Index IX_Accounts_Portfolio_Status (portfolio_id, status) INCLUDE (balance, account_number).',
    before: {
      sql: `SELECT port.name, acc.account_number, acc.balance, acc.status\nFROM dbo.Accounts acc INNER JOIN dbo.Portfolios port ON acc.portfolio_id = port.id\nWHERE acc.balance > 5000.00 AND acc.status = 'ACTIVE';`,
      operator: 'Nested Loops (Key Lookup x100k)',
      operatorType: 'lookup',
      logicalReads: 104500,
      cpuTimeMs: 1890,
      durationMs: 2100,
      planSteps: [
        'Index Seek on Accounts (portfolio_id) [Cost 15%]',
        'Nested Loops Key Lookup on Accounts Clustered Index (100k times) [Cost 75%]',
        'Hash Match Join Portfolios [Cost 10%]'
      ],
      costBreakdown: [
        { step: '100,000x Key Lookups', costPct: 75 },
        { step: 'Index Seek Accounts', costPct: 15 },
        { step: 'Hash Join Portfolios', costPct: 10 }
      ]
    },
    after: {
      sql: `SELECT port.name, acc.account_number, acc.balance, acc.status\nFROM dbo.Accounts acc WITH (NOLOCK)\nINNER JOIN dbo.Portfolios port WITH (NOLOCK) ON acc.portfolio_id = port.id\nWHERE acc.portfolio_id IS NOT NULL AND acc.status = 'ACTIVE' AND acc.balance > 5000.00;`,
      operator: 'Pure Index Seek (Covered)',
      operatorType: 'seek',
      logicalReads: 1450,
      cpuTimeMs: 50,
      durationMs: 75,
      planSteps: [
        'Covered Index Seek (IX_Accounts_Portfolio_Status) [Cost 85%]',
        'Index Seek on Portfolios [Cost 15%]'
      ],
      costBreakdown: [
        { step: 'Covered Index Seek', costPct: 85 },
        { step: 'Portfolios Seek', costPct: 15 }
      ]
    },
    indexApplied: 'IX_Accounts_Portfolio_Status INCLUDE (balance, customer_id)',
    sargableReason: 'Including balance & status in the nonclustered index leaf nodes completely eliminates Key Lookups.'
  }
];

export const ETL_STEPS: EtlStep[] = [
  {
    id: 'step-1-raw',
    title: '1. Raw Ingestion Layer',
    layer: 'RAW',
    description: 'Ingests unconstrained raw CSV/API string feeds into staging.Payments buffer with UUID batch tracking.',
    sqlSnippet: `INSERT INTO staging.Payments (raw_account_number, raw_payment_date, raw_amount, batch_id)\nVALUES ('ACC-0001234', '2026-06-15 14:30:00', '1250.00', NEWID());`,
    status: 'idle',
    recordsProcessed: 50000,
    logMessages: [
      '[RAW] Initialized batch ID: e1f49a2b-8c10-492a-b210-9011ff889021',
      '[RAW] Received 50,000 raw string payloads from external recovery feed.',
      '[RAW] Staged into staging.Payments buffer in 1.2s.'
    ]
  },
  {
    id: 'step-2-staging',
    title: '2. Staging Buffer Cleansing',
    layer: 'STAGING',
    description: 'Applies TRIM, UPPER, safe type casting (TRY_CONVERT), and default values.',
    sqlSnippet: `SELECT TRY_CONVERT(DATETIME2(0), LTRIM(RTRIM(raw_payment_date))) AS payment_date,\n       TRY_CONVERT(DECIMAL(18,2), LTRIM(RTRIM(raw_amount))) AS amount\nFROM staging.Payments WHERE batch_id = @BatchId;`,
    status: 'idle',
    recordsProcessed: 49820,
    logMessages: [
      '[STAGING] Executing staging.usp_TransformStagingPayments for Batch e1f49a2b...',
      '[STAGING] Trimmed leading/trailing whitespace across 50,000 rows.',
      '[STAGING] Cast 49,820 valid date/amount values. Flagged 180 invalid string format rows.'
    ]
  },
  {
    id: 'step-3-quality',
    title: '3. Data Quality Audit Engine',
    layer: 'QUALITY',
    description: 'Audits orphan customer foreign keys, negative balances, and promise SLA inconsistencies.',
    sqlSnippet: `INSERT INTO dbo.DataQualityLog (CheckName, Status, OrphanCount)\nSELECT 'Orphan Customer Accounts', CASE WHEN COUNT(*) = 0 THEN 'PASS' ELSE 'FAIL' END, COUNT(*)\nFROM dbo.Accounts acc LEFT JOIN dbo.Customers cust ON acc.customer_id = cust.id WHERE cust.id IS NULL;`,
    status: 'idle',
    recordsProcessed: 5,
    logMessages: [
      '[QUALITY] Audit Rule 1: Orphan Customer Accounts -> PASS (0 orphans).',
      '[QUALITY] Audit Rule 2: Negative Balances -> PASS (0 negative balances).',
      '[QUALITY] Audit Rule 3: Unassigned Advisor Payments -> PASS.',
      '[QUALITY] Audit Rule 4: Promise Due Date < Promise Date -> PASS.',
      '[QUALITY] Audit Rule 5: Duplicate Customer Email -> WARNING (12 duplicates logged).'
    ]
  },
  {
    id: 'step-4-transform',
    title: '4. Set-Based Deduplication',
    layer: 'TRANSFORM',
    description: 'Deduplicates record duplicates using window function ROW_NUMBER() OVER (PARTITION BY account_number, payment_date).',
    sqlSnippet: `WITH Deduplicated AS (\n    SELECT *, ROW_NUMBER() OVER (PARTITION BY account_id, payment_date ORDER BY ingestion_time DESC) AS RowNum\n    FROM staging.Payments\n)\nINSERT INTO staging.CleanedPayments SELECT ... WHERE RowNum = 1;`,
    status: 'idle',
    recordsProcessed: 49750,
    logMessages: [
      '[TRANSFORM] Executed ROW_NUMBER() window function deduplication.',
      '[TRANSFORM] Identified and removed 70 duplicate transaction entries.',
      '[TRANSFORM] Cleaned buffer populated with 49,750 validated records.'
    ]
  },
  {
    id: 'step-5-load',
    title: '5. Idempotent Production Load',
    layer: 'PRODUCTION',
    description: 'Executes transaction-wrapped MERGE and account balance recalculation with XACT_STATE() error handling.',
    sqlSnippet: `BEGIN TRANSACTION;\nINSERT INTO dbo.Payments (account_id, advisor_id, payment_date, amount, payment_method)\nSELECT cp.account_id, cp.advisor_id, cp.payment_date, cp.amount, cp.payment_method\nFROM staging.CleanedPayments cp WHERE cp.batch_id = @BatchId AND NOT EXISTS (...);\nUPDATE acc SET acc.balance = acc.balance - pay.TotalPaid FROM dbo.Accounts acc ...;\nCOMMIT TRANSACTION;`,
    status: 'idle',
    recordsProcessed: 49750,
    logMessages: [
      '[PRODUCTION] Initiating explicit transaction (BEGIN TRANSACTION).',
      '[PRODUCTION] Inserted 49,750 records into dbo.Payments.',
      '[PRODUCTION] Recalculated account balances across 38,200 affected accounts.',
      '[PRODUCTION] Marked 1,120 settled accounts as status = \'SETTLED\'.',
      '[PRODUCTION] Truncated batch staging buffer. Transaction COMMITTED successfully.'
    ]
  }
];

export const DATA_QUALITY_CHECKS: DataQualityCheck[] = [
  {
    id: 1,
    name: 'Orphan Customer Accounts',
    status: 'PASS',
    orphanCount: 0,
    description: 'Verifies every Account record links to a valid Customer ID in dbo.Customers.',
    sql: `SELECT COUNT(*) FROM dbo.Accounts acc LEFT JOIN dbo.Customers cust ON acc.customer_id = cust.id WHERE cust.id IS NULL;`
  },
  {
    id: 2,
    name: 'Negative Account Balances',
    status: 'PASS',
    orphanCount: 0,
    description: 'Ensures no active or closed accounts contain balance values less than $0.00.',
    sql: `SELECT COUNT(*) FROM dbo.Accounts WHERE balance < 0;`
  },
  {
    id: 3,
    name: 'Unassigned Advisor Payments',
    status: 'PASS',
    orphanCount: 0,
    description: 'Verifies all payments reference active, existing Advisors in dbo.Advisors.',
    sql: `SELECT COUNT(*) FROM dbo.Payments p LEFT JOIN dbo.Advisors adv ON p.advisor_id = adv.id WHERE adv.id IS NULL OR adv.active = 0;`
  },
  {
    id: 4,
    name: 'Inconsistent Promise Due Dates',
    status: 'PASS',
    orphanCount: 0,
    description: 'Checks for payment promises where due_date occurs prior to promise_date.',
    sql: `SELECT COUNT(*) FROM dbo.Promises WHERE due_date < promise_date;`
  },
  {
    id: 5,
    name: 'Duplicate Customer Email Addresses',
    status: 'WARNING',
    orphanCount: 14,
    description: 'Flags customers sharing identical email addresses for deduplication triage.',
    sql: `SELECT email FROM dbo.Customers WHERE email IS NOT NULL GROUP BY email HAVING COUNT(*) > 1;`
  }
];
