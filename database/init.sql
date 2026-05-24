-- ============================================================
-- UserManagement — Manual SQL Init Script
-- Run this ONLY if you prefer to create the schema manually.
-- The app auto-creates the DB on first startup via EF Core.
-- ============================================================

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'UserManagementDb')
BEGIN
    CREATE DATABASE UserManagementDb;
    PRINT 'Database created.';
END
GO

USE UserManagementDb;
GO

IF NOT EXISTS (SELECT * FROM sysobjects WHERE name = 'Users' AND xtype = 'U')
BEGIN
    CREATE TABLE Users (
        Id          UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
        Email       NVARCHAR(256)    NOT NULL,
        PasswordHash NVARCHAR(MAX)   NOT NULL,   -- BCrypt string (work factor 12)
        Name        NVARCHAR(150)    NOT NULL,
        Role        NVARCHAR(20)     NOT NULL DEFAULT 'user',
        IsActive    BIT              NOT NULL DEFAULT 1,
        CreatedAt   DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
        UpdatedAt   DATETIME2        NULL,
        CONSTRAINT PK_Users      PRIMARY KEY (Id),
        CONSTRAINT UQ_Users_Email UNIQUE      (Email)
    );
    PRINT 'Table Users created.';
END
GO

-- Seed data is injected by DataSeeder.cs on startup using BCrypt.
-- To verify after first run:
-- SELECT Id, Email, Name, Role, IsActive, CreatedAt FROM Users;
