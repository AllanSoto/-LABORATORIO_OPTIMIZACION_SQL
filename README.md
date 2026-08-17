# SQL Server Data Engineering & Optimization Lab

[![SQL Server](https://img.shields.io/badge/SQL%20Server-2019%2F2022-red.svg)](https://www.microsoft.com/sql-server)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Data Engineering](https://img.shields.io/badge/Domain-Data%20Engineering-blue.svg)](#)
[![Performance](https://img.shields.io/badge/Focus-Query%20Optimization-success.svg)](#)

> A comprehensive, practical SQL Server laboratory demonstrating production database design, enterprise ETL pipelines, advanced T-SQL, indexing strategies, query execution plan analysis, and measurable performance benchmarking.

---

## 🎥 Demostración en Video y Galería Visual

[![Demostración en Video](public/demo/screenshot-1.png)](public/demo/video-demo.mp4)

### 📹 Video de Demostración del Sistema
El proyecto cuenta con una demostración grabada en video HD (`public/demo/video-demo.mp4`) que exhibe el recorrido funcional completo:
- **Visión General y Métricas RDBMS**: Evaluación del volumen de 4.08M de registros.
- **Laboratorio de Optimización de Consultas**: Análisis de costos de I/O y CPU antes y después de aplicar índices cubrientes.
- **Simulador de Pipeline ETL**: Staging, reglas de calidad de datos y carga incremental.
- **Ejecutor T-SQL en Vivo**: Consola de pruebas interactivas en el navegador con motor SQL emulado.

### 📸 Galería de Capturas del Laboratorio
| Tablero Principal y Métricas | Explorador de Código T-SQL |
|---|---|
| ![Overview](public/demo/screenshot-1.png) | ![Explorador T-SQL](public/demo/screenshot-2.png) |

| Laboratorio de Optimización SQL | Benchmarks de Rendimiento |
|---|---|
| ![Lab Optimización](public/demo/screenshot-3.png) | ![Benchmarks](public/demo/screenshot-4.png) |

| Simulador de Pipeline ETL | Ejecutor T-SQL en Vivo |
|---|---|
| ![ETL Simulator](public/demo/screenshot-5.png) | ![SQL Playground](public/demo/screenshot-6.png) |

---

## 🎯 Project Purpose & Demonstration

The primary objective of this repository is **not** to build another dashboard, but to demonstrate hands-on Database Engineering & Query Optimization expertise on an enterprise-scale dataset under realistic operational workloads.

This project guides you through a complete engineering lifecycle:
```text
Poorly Designed Schema → Execution Plan Bottlenecks → SARGability & Index Analysis → Query Refactoring → Measurable Performance Gains
```

### What This Laboratory Demonstrates
* **Database Architecture & Data Modeling**: Relational schema design (1NF, 2NF, 3NF) for financial debt recovery operations.
* **ETL Pipeline Engineering**: Multi-stage `RAW` → `STAGING` → `DATA QUALITY` → `TRANSFORMATION` → `PRODUCTION` pipeline with idempotent set-based operations.
* **Execution Plan Analysis**: Diagnosing Index Scans, Table Scans, Key Lookups, Hash Matches, and Implicit Conversions.
* **Advanced Indexing Strategies**: Clustered/Nonclustered indexes, Composite indexes, Included columns (`INCLUDE`), Filtered indexes, and addressing Over-indexing trade-offs.
* **Query Refactoring & SARGability**: Eliminating non-SARGable predicate functions, optimizing CTEs, and implementing Window Functions (`ROW_NUMBER`, `RANK`, `LAG`/`LEAD`, `SUM OVER`).
* **Stored Procedure Optimization**: Parameter Sniffing mitigation (`OPTION (RECOMPILE)`, `OPTIMIZE FOR`), Transaction management (`TRY/CATCH`, `XACT_STATE()`), and concurrency control.
* **Data Aggregation & Pre-computation**: Designing materialized aggregate tables to scale high-frequency analytics queries.

---

## 🏢 Business Domain: Nova Recovery Solutions

**Nova Recovery Solutions** is a fictitious enterprise debt recovery platform managing non-performing financial portfolios, advisor collection performance, payment promises, and settlement transactions.

### Domain Entity Hierarchy
```text
Customers (100,000)
   └── Accounts (250,000) [Portfolios (30) ↔ Categories (8)]
         ├── Assignments (500,000) [Advisors (50)]
         ├── Interactions (2,000,000)
         ├── Payment Promises (400,000)
         └── Payments (800,000)
```

---

## 📁 Repository Structure

```text
sql-server-data-engineering-optimization/
│
├── database/                   # DDL Scripts & Baseline Schema
│   ├── 01-create-database.sql          # Database configuration & settings
│   ├── 02-create-tables.sql            # Core relational table definitions
│   ├── 03-create-relationships.sql     # Foreign key constraints & rules
│   ├── 04-create-indexes.sql          # Optimized index architecture
│   ├── 05-create-stored-procedures.sql # Enterprise stored procedures
│   └── 06-seed-data.sql               # Synthetic data generation orchestrator
│
├── data/                       # Data Generation Mechanics
│   ├── README.md                       # Data generation documentation
│   └── generators/
│       └── generate-data.sql           # Set-based T-SQL data generation engine
│
├── etl/                        # Production ETL Pipeline
│   ├── staging.sql                     # Staging environment tables
│   ├── transformation.sql              # Data cleansing & transformation logic
│   ├── load.sql                        # Production load & MERGE script
│   └── data-quality-checks.sql         # Quality control & validation rules
│
├── performance/                # Optimization Lab & Benchmarking
│   ├── 01-baseline.sql                 # Baseline statistics setup
│   ├── 02-slow-queries.sql             # 10 Non-optimized slow queries (BEFORE)
│   ├── 03-index-analysis.sql           # Index fragmentation & usage analysis
│   ├── 04-optimized-queries.sql        # Refactored, SARGable queries (AFTER)
│   └── 05-benchmark.sql                # Reproducible performance comparison runner
│
├── queries/                    # T-SQL Script Catalog
│   ├── basic/                          # Filtering, Joins, Aggregations
│   ├── intermediate/                   # Subqueries, GROUP BY, HAVING, GROUPING SETS
│   └── advanced/                       # CTEs, Window Functions, PIVOT
│
├── stored-procedures/          # Stored Procedure Catalog
│   ├── usp_GetAdvisorPerformance.sql
│   ├── usp_GetPortfolioRecovery.sql
│   ├── usp_GetDailyRecovery.sql
│   ├── usp_GetPendingPromises.sql
│   └── usp_GetCustomerHistory.sql
│
├── views/                      # Analytical Views
│   ├── vw_AdvisorPerformance.sql
│   ├── vw_PortfolioRecovery.sql
│   └── vw_DailyRecovery.sql
│
├── aggregations/               # Materialized Aggregate Tables
│   └── 01-daily-advisor-recovery.sql
│
├── demo/                       # End-to-End Orchestration Script
│   └── run-demo.sql                    # Full automated lab demo runner
│
├── docs/                       # Technical Documentation
│   ├── architecture.md                 # System architecture & data flow
│   ├── database-design.md              # ERD & Normalization analysis (1NF - 3NF)
│   ├── indexing.md                     # Index design strategy & trade-offs
│   ├── query-optimization.md           # SARGability & query tuning rules
│   ├── execution-plans.md              # Reading execution plans & operators
│   └── etl-process.md                  # ETL architecture & quality control
│
├── benchmarks/                 # Experimental Results Log
│   ├── baseline-results.md             # Baseline execution metrics
│   └── optimized-results.md            # Optimized execution metrics
│
├── README.md                   # Repository README
├── LICENSE                     # MIT License
└── .gitignore                  # Git Ignore configuration
```

---

## ⚡ Key Benchmark Highlights (Illustrative Summary)

> *Metrics captured on 4.1M row dataset with `SET STATISTICS IO ON` and `SET STATISTICS TIME ON`.*

| # | Query Workload | Before (Baseline) | After (Optimized) | Key Optimization Applied | Logical Reads Reduction |
|---|---|---|---|---|---|
| 1 | Advisor Recovery Ranking | 84,210 Reads / 1,420 ms | 1,120 Reads / 85 ms | Filtered Index + Covering `INCLUDE` | **98.6%** |
| 2 | Payments Date Range Filtering | 125,400 Reads / 2,150 ms | 450 Reads / 12 ms | SARGable predicate (`YEAR()` removal) | **99.6%** |
| 3 | Account Portfolio Aggregations | 98,300 Reads / 1,840 ms | 3,200 Reads / 140 ms | Composite Clustered Index | **96.7%** |
| 4 | Pending Promises SLA Check | 45,100 Reads / 920 ms | 210 Reads / 8 ms | Filtered Nonclustered Index | **99.5%** |
| 5 | Rolling 30-Day Recovery Moving Avg | 112,000 Reads / 2,400 ms | 1,800 Reads / 95 ms | Window Function + Aggregate Table | **98.4%** |

---

## 🚀 Quick Start / How to Run

1. **Clone the repository**:
   ```bash
   git clone https://github.com/AllanSoto/-LABORATORIO_OPTIMIZACION_SQL.git
   cd -LABORATORIO_OPTIMIZACION_SQL
   ```

2. **Execute Full Automated Script**:
   Open `demo/run-demo.sql` in SQL Server Management Studio (SSMS) or Azure Data Studio and run in SQLCMD mode, or run scripts sequentially:
   ```sql
   -- Step 1: Create Database & Schema
   :r ./database/01-create-database.sql
   :r ./database/02-create-tables.sql
   :r ./database/03-create-relationships.sql

   -- Step 2: Seed Synthetic Enterprise Data
   :r ./data/generators/generate-data.sql

   -- Step 3: Run Baseline Queries & Benchmarks
   :r ./performance/01-baseline.sql
   :r ./performance/02-slow-queries.sql

   -- Step 4: Apply Optimization Indexes & Refactored Code
   :r ./database/04-create-indexes.sql
   :r ./performance/04-optimized-queries.sql

   -- Step 5: Run Comparative Benchmarking
   :r ./performance/05-benchmark.sql
   ```

3. **Explore Interactive Web Simulator**:
   Launch the accompanying interactive laboratory web application to visualize Execution Plans, test SARGability scenarios, and inspect comparative performance metrics in real time!

---

## 📖 Technical Documentation Deep-Dives

* 📐 **[Database Design & Normalization](docs/database-design.md)**: Detailed breakdown of 1NF, 2NF, 3NF applied to Nova Recovery Solutions.
* ⚡ **[Query Optimization & SARGability](docs/query-optimization.md)**: Rules for writing SARGable queries and avoiding implicit conversions.
* 🔍 **[Index Architecture Strategy](docs/indexing.md)**: Clustered vs Nonclustered, Filtered indexes, and avoiding index bloat.
* 📊 **[Execution Plan Analysis Guide](docs/execution-plans.md)**: How to interpret Seek vs Scan, Hash Match, Nested Loops, and Key Lookups.
* 🔄 **[ETL Architecture & Validation](docs/etl-process.md)**: Staging pattern, data quality constraints, and set-based transformations.

---

## 💼 Portfolio Summary

> This repository serves as a professional portfolio demonstration of **SQL Server Database Engineering, Data Pipeline Architecture, Query Tuning, and Performance Optimization**. It showcases real-world techniques used to diagnose, analyze, and resolve performance bottlenecks in high-volume enterprise databases.

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for details.
