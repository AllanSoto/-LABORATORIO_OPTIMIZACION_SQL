# Database Design & Normalization Analysis

## Relational Data Model Architecture

The **Nova Recovery Solutions** database is modeled adhering strictly to Third Normal Form (3NF) to guarantee data integrity, eliminate update anomalies, and enforce business rules at the schema level.

---

## 1. First Normal Form (1NF)

### Rules Applied
1. **Atomic Values**: Each column contains scalar, indivisible values.
2. **No Repeating Groups**: Attributes like multiple phone numbers or payment history arrays are broken out into child tables.
3. **Primary Key Requirement**: Every table features a unique surrogate Primary Key (`IDENTITY`).

### Example from Nova Recovery Solutions
* **Bad Design (Non-1NF)**: Storing customer contact history inside a single `notes NVARCHAR(MAX)` field on the `Accounts` table as `2026-01-01: Call placed; 2026-01-15: Payment promised`.
* **1NF Solution**: Extracted into a dedicated `dbo.Interactions` child table with atomic fields: `interaction_date`, `interaction_type`, `result`, and `contacted`.

---

## 2. Second Normal Form (2NF)

### Rules Applied
1. Meets all 1NF requirements.
2. **Full Functional Dependency**: Every non-key attribute is fully dependent on the entire primary key, eliminating partial dependencies.

### Example from Nova Recovery Solutions
* **Why `Customers` is separated from `Accounts`**:
  * If customer details (`full_name`, `email`, `phone`) were stored inside the `Accounts` table, updating a customer's email would require updating N account rows, creating update anomalies.
  * `Customers` exists independently with surrogate key `id`. `Accounts` references `customer_id` via Foreign Key constraint.

---

## 3. Third Normal Form (3NF)

### Rules Applied
1. Meets all 2NF requirements.
2. **No Transitive Dependencies**: Non-key attributes must not depend on other non-key attributes.

### Example from Nova Recovery Solutions
* **Why `Categories` is separated from `Portfolios`**:
  * A portfolio belongs to a debt category (e.g., `TELECOM`, `BANK`).
  * Storing `category_name` and `category_description` directly inside `Portfolios` creates a transitive dependency (`portfolio_id` → `category_id` → `category_description`).
  * By isolating `Categories` in its own table (`dbo.Categories`), changing a category's description happens in exactly 1 place.

---

## Entity Relationship Summary

```text
Categories (1) ───< (N) Portfolios (1) ───< (N) Accounts (1) >─── (1) Customers
                                                │
                          ┌─────────────────────┼─────────────────────┐
                          ▼                     ▼                     ▼
                  Assignments (N)        Interactions (N)        Payments (N)
                          ▲                     ▲                     ▲
                          │                     │                     │
                          └─────────────────────┴─────────────────────┘
                                                │
                                          Advisors (1)
```
