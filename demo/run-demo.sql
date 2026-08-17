-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: demo/run-demo.sql
-- Description: Automated Master Demo Script - Runs Complete Laboratory Workflow
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE master;
GO

PRINT '====================================================================';
PRINT '  SQL SERVER DATA ENGINEERING & OPTIMIZATION LAB - DEMO RUNNER      ';
PRINT '  Nova Recovery Solutions Enterprise Workload Simulator             ';
PRINT '====================================================================';

-- STEP 1: Create Database & Infrastructure
PRINT '--> Step 1/6: Building Database Schema & Storage...';
:r ../database/01-create-database.sql
:r ../database/02-create-tables.sql
:r ../database/03-create-relationships.sql

-- STEP 2: Seed Enterprise Synthetic Data
PRINT '--> Step 2/6: Seeding Synthetic Enterprise Data (4.1M+ Records)...';
:r ../database/06-seed-data.sql
:r ../data/generators/generate-data.sql

-- STEP 3: Execute Data Quality & Integrity Audits
PRINT '--> Step 3/6: Running Data Quality Audit Checks...';
:r ../etl/data-quality-checks.sql

-- STEP 4: Run Non-Optimized Baseline Workload
PRINT '--> Step 4/6: Executing Baseline Workload (BEFORE Optimization)...';
:r ../performance/01-baseline.sql
:r ../performance/02-slow-queries.sql

-- STEP 5: Apply Production Indexes & Stored Procedures
PRINT '--> Step 5/6: Applying Target Index Architecture & Stored Procedures...';
:r ../database/04-create-indexes.sql
:r ../database/05-create-stored-procedures.sql

-- STEP 6: Run Refactored SARGable Workload & Benchmarks
PRINT '--> Step 6/6: Executing Refactored Workload (AFTER Optimization)...';
:r ../performance/04-optimized-queries.sql
:r ../performance/05-benchmark.sql

PRINT '====================================================================';
PRINT '  DEMO LAB COMPLETED SUCCESSFULLY! Review results in sys.dm_exec_query_stats ';
PRINT '====================================================================';
GO
