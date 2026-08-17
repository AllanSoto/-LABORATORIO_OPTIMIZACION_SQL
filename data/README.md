# Synthetic Data Generation Mechanics

This directory contains T-SQL scripts for populating the **Nova Recovery Solutions** database with synthetic enterprise data.

## Target Volume Scale
* **Customers**: 100,000 rows
* **Advisors**: 50 active collectors across 4 teams
* **Categories**: 8 debt sectors
* **Portfolios**: 30 recovery portfolios
* **Accounts**: 250,000 accounts
* **Assignments**: 500,000 advisor assignment records
* **Interactions**: 2,000,000 collection interaction logs
* **Payment Promises**: 400,000 promise records
* **Payments**: 800,000 transaction records

## Realism & Skew Distribution
The generation script (`generate-data.sql`) uses set-based T-SQL constructs (`CTE`, `CROSS JOIN`, `NEWID()`, `RAND()`, `ABS(CHECKSUM(NEWID()))`) to produce realistic distribution patterns:
1. **Pareto Portfolio Distribution**: 20% of portfolios represent 80% of total balance.
2. **Advisor Workload Variation**: Senior advisors handle higher account counts.
3. **Promise Keep Rate**: Approximately 45% of promises end up in `KEPT` status, 40% `BROKEN`, 15% `PENDING`.
4. **Payment Amounts**: Log-normal distribution mimicking real collection payments ($25.00 to $15,000.00).

## Reproducibility
The data generator is completely deterministic when set up with fixed seed values, allowing benchmarking tests to be re-run and verified consistently.
