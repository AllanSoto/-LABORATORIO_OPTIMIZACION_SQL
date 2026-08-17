-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: performance/01-baseline.sql
-- Description: Environment setup & statistics baseline configuration
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE NovaRecoveryDB;
GO

PRINT 'Initializing Statistics & Clear Cache Environment for Baseline Benchmarking...';

-- Clear procedure cache and buffer pool for true cold-start benchmarking
-- NOTE: ONLY run CHECKPOINT and DBCC DROPCLEANBUFFERS in test / lab environments!
CHECKPOINT;
DBCC DROPCLEANBUFFERS;
DBCC FREEPROCCACHE;
GO

-- Enable IO and TIME statistics output
SET STATISTICS IO ON;
SET STATISTICS TIME ON;
GO

PRINT 'Performance baseline statistics enabled (STATISTICS IO/TIME ON).';
GO
