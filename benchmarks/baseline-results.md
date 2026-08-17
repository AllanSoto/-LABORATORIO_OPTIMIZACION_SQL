# Baseline Query Execution Metrics (BEFORE Optimization)

*Environment: SQL Server 2022 | Database: NovaRecoveryDB (4.1M Records)*
*Metrics captured via SET STATISTICS IO, TIME ON*

| Query ID | Query Name | Operator Type | Logical Reads | CPU Time (ms) | Elapsed Time (ms) | Notes |
|---|---|---|---|---|---|---|
| Q1 | Advisor Recovery | Clustered Index Scan | 84,210 | 1,280 | 1,420 | Implicit conversion + Table scan |
| Q2 | Payments Date Range | Clustered Index Scan | 125,400 | 1,950 | 2,150 | Non-SARGable `YEAR()` function |
| Q3 | Accounts by Portfolio | Index Scan | 98,300 | 1,620 | 1,840 | `ISNULL()` wrapper on status |
| Q4 | Interactions by Advisor | Table Scan | 215,000 | 3,100 | 3,450 | Unindexed search on 2M rows |
| Q5 | Monthly Recovery Trend | N x Index Scan | 112,000 | 2,100 | 2,400 | Correlated subqueries in loop |
| Q6 | Customer History Search | Table Scan | 14,200 | 380 | 450 | Leading wildcard `%Agent%` |
| Q7 | Top Advisors Ranking | Sort + Scan | 88,400 | 1,450 | 1,680 | Large memory grant sort |
| Q8 | Pending Promises SLA | Table Scan | 45,100 | 820 | 920 | Scans completed/cancelled promises |
| Q9 | Daily Payments | Hash Spool | 132,000 | 2,250 | 2,510 | `CONVERT(VARCHAR)` date join |
| Q10 | Portfolio Recovery | Key Lookup | 104,500 | 1,890 | 2,100 | 100,000+ Key Lookups |
