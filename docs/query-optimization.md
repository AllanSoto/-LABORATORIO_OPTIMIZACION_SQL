# Query Optimization & SARGability Principles

## What is SARGability?

**SARGable** stands for **S**earch **Arg**ument**able**. A query predicate is SARGable if the SQL Server Query Optimizer can utilize an index seek operator to navigate directly to matching B-Tree leaf nodes, rather than evaluating functions line-by-line across every page.

---

## Anti-Pattern 1: Function Wrapping on Predicates

### Bad (Non-SARGable)
```sql
-- Forces SQL Server to execute YEAR() and MONTH() on ALL 800,000 rows
SELECT * FROM dbo.Payments 
WHERE YEAR(payment_date) = 2026 AND MONTH(payment_date) = 6;
```
* **Operator**: `Clustered Index Scan`
* **Logical Reads**: ~125,400
* **Duration**: 2,150 ms

### Good (SARGable)
```sql
-- Evaluates constant expression once, allowing B-Tree Seek
SELECT * FROM dbo.Payments 
WHERE payment_date >= '2026-06-01 00:00:00' 
  AND payment_date <  '2026-07-01 00:00:00';
```
* **Operator**: `Index Seek`
* **Logical Reads**: ~450
* **Duration**: 12 ms (**99.4% faster**)

---

## Anti-Pattern 2: Implicit Type Conversions

### Bad
```sql
-- Passing NVARCHAR literal to VARCHAR column forces CONVERT_IMPLICIT() on every row
SELECT * FROM dbo.Advisors WHERE advisor_code = N'ADV-001';
```

### Good
```sql
-- Exact matching data type
SELECT * FROM dbo.Advisors WHERE advisor_code = 'ADV-001';
```

---

## Anti-Pattern 3: Leading Wildcards in `LIKE`

### Bad
```sql
-- Leading wildcard '%Name%' prevents index seek
SELECT * FROM dbo.Customers WHERE full_name LIKE '%Agent 10%';
```

### Good
```sql
-- Prefix search enables B-Tree range seek
SELECT * FROM dbo.Customers WHERE full_name LIKE 'Agent 10%';
```
