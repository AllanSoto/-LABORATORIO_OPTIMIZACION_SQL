# Index Architecture & Optimization Strategy

## Index Types Implemented

### 1. Clustered Indexes
* Applied to the surrogate primary key (`IDENTITY`) of every table.
* Defines physical storage layout on disk (B-Tree structure).

### 2. Composite Nonclustered Indexes
* Combines high-selectivity filter predicate columns with join keys.
* Example: `dbo.Payments (payment_date ASC, advisor_id ASC)` allows SQL Server to perform an **Index Seek** directly to a date boundary.

### 3. Covered Indexes (`INCLUDE` Clause)
* Appends non-key payload attributes to leaf nodes of the B-tree index.
* **Eliminates Key Lookups**: Replaces costly `Nested Loops (Key Lookup)` operators with instant index leaf scans.
* Example:
  ```sql
  CREATE NONCLUSTERED INDEX IX_Payments_Account_Date
  ON dbo.Payments (account_id ASC, payment_date DESC)
  INCLUDE (amount, advisor_id);
  ```

### 4. Filtered Indexes
* Index created on a strict subset of rows using a `WHERE` predicate.
* **Massive Footprint Reduction**: On `dbo.Promises`, where only 15% of records are `PENDING`, a filtered index indexes only `status = 'PENDING'`.
* Result: 85% reduction in index storage and maintenance overhead during `UPDATE`/`INSERT` operations!
  ```sql
  CREATE NONCLUSTERED INDEX IX_Promises_Pending_DueDate
  ON dbo.Promises (due_date ASC, advisor_id ASC)
  INCLUDE (account_id, promised_amount)
  WHERE status = 'PENDING';
  ```

---

## Over-Indexing & Maintenance Trade-offs

> **More indexes do not equal better performance!**

Every nonclustered index introduces measurable overhead:
1. **Write Overhead**: `INSERT`, `UPDATE`, and `DELETE` operations must update every associated B-Tree index.
2. **Storage Footprint**: Increases database file size and RAM cache consumption (`Buffer Pool`).
3. **Fragmentation**: Page splits occur during out-of-order inserts.

### Maintenance Strategy
* **Reorganize**: Applied when average fragmentation is between 10% and 30%.
* **Rebuild**: Applied when fragmentation exceeds 30% (`ALTER INDEX ... REBUILD WITH (ONLINE = ON, DATA_COMPRESSION = PAGE)`).
