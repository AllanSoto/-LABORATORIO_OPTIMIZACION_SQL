-- ============================================================================
-- SQL Server Data Engineering & Optimization Lab
-- File: 01-create-database.sql
-- Description: Creates the NovaRecovery database with optimized filegroups and settings
-- Author: Senior SQL Server Database Engineer
-- ============================================================================

USE master;
GO

IF EXISTS (SELECT name FROM sys.databases WHERE name = N'NovaRecoveryDB')
BEGIN
    ALTER DATABASE NovaRecoveryDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE NovaRecoveryDB;
END;
GO

CREATE DATABASE NovaRecoveryDB
ON PRIMARY 
(
    NAME = N'NovaRecovery_Data',
    FILENAME = N'C:\SQLData\NovaRecovery_Data.mdf',
    SIZE = 512MB,
    FILEGROWTH = 128MB
)
LOG ON 
(
    NAME = N'NovaRecovery_Log',
    FILENAME = N'C:\SQLLogs\NovaRecovery_Log.ldf',
    SIZE = 256MB,
    FILEGROWTH = 64MB
);
GO

ALTER DATABASE NovaRecoveryDB SET RECOVERY SIMPLE;
ALTER DATABASE NovaRecoveryDB SET READ_COMMITTED_SNAPSHOT ON;
ALTER DATABASE NovaRecoveryDB SET ALLOW_SNAPSHOT_ISOLATION ON;
ALTER DATABASE NovaRecoveryDB SET AUTO_CREATE_STATISTICS ON;
ALTER DATABASE NovaRecoveryDB SET AUTO_UPDATE_STATISTICS ON;
ALTER DATABASE NovaRecoveryDB SET AUTO_UPDATE_STATISTICS_ASYNC ON;
GO

-- Enable Query Store for performance monitoring
ALTER DATABASE NovaRecoveryDB SET QUERY_STORE = ON (
    OPERATION_MODE = READ_WRITE,
    CLEANUP_POLICY = (STALE_QUERY_THRESHOLD_DAYS = 30),
    DATA_FLUSH_INTERVAL_SECONDS = 900,
    MAX_STORAGE_SIZE_MB = 1000,
    INTERVAL_LENGTH_MINUTES = 60,
    QUERY_CAPTURE_MODE = AUTO
);
GO

USE NovaRecoveryDB;
GO

-- Create schemas for architecture layers
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = N'raw')
    EXEC('CREATE SCHEMA raw AUTHORIZATION dbo;');
GO

IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = N'staging')
    EXEC('CREATE SCHEMA staging AUTHORIZATION dbo;');
GO

PRINT 'Database NovaRecoveryDB created successfully with Query Store enabled.';
GO
