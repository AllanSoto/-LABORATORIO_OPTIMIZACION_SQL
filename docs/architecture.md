# Enterprise System & Pipeline Architecture

## Nova Recovery Solutions System Overview

```text
               INCOMING DATA FEEDS (CSVs, APIs, External Sources)
                                       │
                                       ▼
                       RAW / STAGING LAYER (staging.*)
                   (raw string staging, batch tracking)
                                       │
                                       ▼
                     DATA QUALITY & VALIDATION ENGINE
               (Type casting, deduplication, orphan detection)
                                       │
                                       ▼
                    TRANSFORMATION & SET-BASED LOADING
                      (Cleaned buffers, MERGE, Upsert)
                                       │
                                       ▼
                  PRODUCTION OLTP DATABASE (dbo.*)
        ┌──────────────────────────────┼──────────────────────────────┐
        ▼                              ▼                              ▼
  Core Relational               Covered & Filtered             Materialized Aggregate
   Tables (1NF-3NF)                Index Layer                    Tables (DailySummary)
        │                              │                              │
        └──────────────────────────────┼──────────────────────────────┘
                                       ▼
                     ANALYTICS, QUERY STORE & REPORTING
```

## Storage Engine Architecture
* **Primary Data File (`.mdf`)**: Initial 512 MB, autogrowth 128 MB.
* **Transaction Log (`.ldf`)**: Initial 256 MB, autogrowth 64 MB.
* **Recovery Model**: `SIMPLE` mode for lab environment (minimizes log growth during batch inserts).
* **Isolation Levels**: `READ_COMMITTED_SNAPSHOT ON` (RCSI) enabled to avoid reader-writer blocking.

## Processing Layer Components
1. **Staging Engine**: Non-blocking raw ingestion.
2. **Quality Control Engine**: Pre-load validation logging violations into `dbo.DataQualityLog`.
3. **Index Infrastructure**: High-selectivity nonclustered indexes with page compression enabled.
4. **Aggregation Layer**: Pre-calculated daily statistics for reporting dashboards.
