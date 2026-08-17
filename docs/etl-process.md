# Production ETL Pipeline & Data Quality Framework

## Multi-Stage ETL Workflow

```text
RAW INGESTION ──► STAGING TABLES ──► DQ AUDIT & CLEANSE ──► IDEMPOTENT PRODUCTION MERGE
```

### Stage 1: Raw Ingestion (`staging.*`)
* External data files (CSVs/APIs) land in unconstrained `staging` tables with string fields (`raw_payment_date`, `raw_amount`).
* Generates a unique `batch_id` (`UNIQUEIDENTIFIER`) for end-to-end lineage tracking.

### Stage 2: Data Quality & Cleansing (`staging.usp_TransformStagingPayments`)
* Trims whitespace and normalizes text case.
* Validates type casting using safe functions (`TRY_CONVERT`, `TRY_PARSE`).
* Deduplicates record duplicates using window function `ROW_NUMBER() OVER (PARTITION BY account_number, payment_date ORDER BY ingestion_time DESC)`.

### Stage 3: Quality Log Audit (`dbo.DataQualityLog`)
* Audits for orphan foreign key references, negative balances, and date inconsistencies prior to committing to production.

### Stage 4: Idempotent Load (`staging.usp_LoadCleanedPaymentsToProduction`)
* Wraps production insertion and balance recalculation in an explicit transaction (`BEGIN TRANSACTION` / `COMMIT`).
* Implements `XACT_STATE()` checks inside `CATCH` block to ensure rollback on failure.
