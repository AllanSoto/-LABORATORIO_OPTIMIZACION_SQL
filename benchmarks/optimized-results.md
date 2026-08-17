# Optimized Query Execution Metrics (AFTER Optimization)

*Environment: SQL Server 2022 | Database: NovaRecoveryDB (4.1M Records)*
*Metrics captured via SET STATISTICS IO, TIME ON*

| Query ID | Query Name | Operator Type | Logical Reads | CPU Time (ms) | Elapsed Time (ms) | Reads Reduction | Speedup | Key Optimization Applied |
|---|---|---|---|---|---|---|---|---|
| Q1 | Advisor Recovery | Index Seek | 1,120 | 45 | 85 | **98.6%** | **16.7x** | SARGable predicate + Covered index |
| Q2 | Payments Date Range | Index Seek | 450 | 10 | 12 | **99.6%** | **179.1x** | Date boundary comparison (`YEAR()` removal) |
| Q3 | Accounts by Portfolio | Index Seek | 3,200 | 95 | 140 | **96.7%** | **13.1x** | Removed `ISNULL` function wrapper |
| Q4 | Interactions by Advisor | Index Seek | 12,400 | 210 | 280 | **94.2%** | **12.3x** | Composite index + Page compression |
| Q5 | Monthly Recovery Trend | Stream Aggregate | 1,800 | 60 | 95 | **98.4%** | **25.2x** | Set-based CTE replace correlated subquery |
| Q6 | Customer History Search | Index Seek | 320 | 15 | 22 | **97.7%** | **20.4x** | SARGable prefix search (`LIKE 'Agent%'`) |
| Q7 | Top Advisors Ranking | Stream Aggregate | 2,100 | 80 | 110 | **97.6%** | **15.2x** | Pre-aggregated CTE reduces join cost |
| Q8 | Pending Promises SLA | Filtered Index Seek | 210 | 5 | 8 | **99.5%** | **115.0x** | Filtered index (`WHERE status = 'PENDING'`) |
| Q9 | Daily Payments | Stream Aggregate | 4,200 | 120 | 165 | **96.8%** | **15.2x** | Native date grouping (`CAST(AS DATE)`) |
| Q10 | Portfolio Recovery | Index Seek | 1,450 | 50 | 75 | **98.6%** | **28.0x** | Covering index eliminates Key Lookups |
