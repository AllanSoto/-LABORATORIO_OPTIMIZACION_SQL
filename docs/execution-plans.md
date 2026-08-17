# Execution Plan Operator Analysis Guide

## Key Execution Plan Operators

| Operator | Type | Cost / Efficiency | Description |
|---|---|---|---|
| **Index Seek** | Ideal | High | Navigates directly to target leaf nodes using B-Tree index traversal. |
| **Index Scan** | Suboptimal | Medium/Low | Reads the entire index leaf chain sequentially. |
| **Table Scan** | Bottleneck | Very Low | Scans every data page of a heap table without indexes. |
| **Key Lookup** | Bottleneck | High Cost | Fetches additional non-indexed payload columns from the Clustered Index for every matching nonclustered row. |
| **Hash Match** | Heavy CPU | High Memory | Hashes join keys in tempdb for large unsorted sets. |
| **Nested Loops** | Low Memory | Efficient for small sets | Outer loop iterates through inner table for matches. |
| **Sort** | Memory Grant | Expensive | Sorts result set in memory or spills to tempdb if memory grant is insufficient. |

---

## How to Diagnose Key Lookups
When an execution plan shows `Nested Loops (Key Lookup)` taking 80%+ of total query cost:
1. Identify the Nonclustered Index being seeked.
2. Observe the output columns requested by the query.
3. Add missing output columns to the index using the `INCLUDE (...)` clause.
4. Verify the plan converts from `Key Lookup` to pure `Index Seek`.
