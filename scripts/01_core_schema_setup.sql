-- Mining ERP Core Database Schema Setup
-- PostgreSQL Database Schema for Contract Mining Operations
-- Version: 1.0
-- Created: 2025-01-16

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create schemas for better organization
CREATE SCHEMA IF NOT EXISTS master_data;
CREATE SCHEMA IF NOT EXISTS operations;
CREATE SCHEMA IF NOT EXISTS human_resources;
CREATE SCHEMA IF NOT EXISTS finance;
CREATE SCHEMA IF NOT EXISTS analytics;
CREATE SCHEMA IF NOT EXISTS audit;

-- Set search path to include all schemas
SET search_path TO public, master_data, operations, human_resources, finance, analytics, audit;

-- Create custom types and enums
CREATE TYPE vehicle_status AS ENUM ('active', 'maintenance', 'breakdown', 'retired');
CREATE TYPE employee_status AS ENUM ('active', 'inactive', 'terminated', 'on_leave');
CREATE TYPE shift_type AS ENUM ('day', 'night', 'general');
CREATE TYPE maintenance_type AS ENUM ('preventive', 'corrective', 'breakdown', 'overhaul');
CREATE TYPE incident_severity AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE transaction_type AS ENUM ('debit', 'credit');
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');

-- Create audit trigger function for automatic timestamping
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create audit log function for tracking changes
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit.audit_logs (
            table_name, operation, record_id, new_values, user_id, timestamp
        ) VALUES (
            TG_TABLE_NAME, TG_OP, NEW.id, row_to_json(NEW), 
            COALESCE(current_setting('app.current_user_id', true)::UUID, uuid_generate_v4()), 
            CURRENT_TIMESTAMP
        );
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit.audit_logs (
            table_name, operation, record_id, old_values, new_values, user_id, timestamp
        ) VALUES (
            TG_TABLE_NAME, TG_OP, NEW.id, row_to_json(OLD), row_to_json(NEW),
            COALESCE(current_setting('app.current_user_id', true)::UUID, uuid_generate_v4()),
            CURRENT_TIMESTAMP
        );
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit.audit_logs (
            table_name, operation, record_id, old_values, user_id, timestamp
        ) VALUES (
            TG_TABLE_NAME, TG_OP, OLD.id, row_to_json(OLD),
            COALESCE(current_setting('app.current_user_id', true)::UUID, uuid_generate_v4()),
            CURRENT_TIMESTAMP
        );
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create base audit table
CREATE TABLE IF NOT EXISTS audit.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(100) NOT NULL,
    operation VARCHAR(10) NOT NULL,
    record_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    user_id UUID,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT
);

-- Create indexes for audit logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_name ON audit.audit_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_record_id ON audit.audit_logs(record_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit.audit_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit.audit_logs(user_id);

-- Create user sessions table for authentication tracking
CREATE TABLE IF NOT EXISTS audit.user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address INET,
    user_agent TEXT,
    login_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    logout_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create system configuration table
CREATE TABLE IF NOT EXISTS audit.system_configurations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value TEXT,
    description TEXT,
    is_encrypted BOOLEAN DEFAULT false,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Add triggers for system configuration
CREATE TRIGGER update_system_configurations_updated_at
    BEFORE UPDATE ON audit.system_configurations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default system configurations
INSERT INTO audit.system_configurations (config_key, config_value, description) VALUES
('app_name', 'Mining Suite ERP', 'Application name'),
('app_version', '1.0.0', 'Current application version'),
('maintenance_mode', 'false', 'System maintenance mode flag'),
('max_login_attempts', '5', 'Maximum login attempts before lockout'),
('session_timeout_minutes', '480', 'Session timeout in minutes (8 hours)'),
('backup_retention_days', '90', 'Database backup retention period'),
('audit_log_retention_days', '365', 'Audit log retention period')
ON CONFLICT (config_key) DO NOTHING;

COMMENT ON SCHEMA master_data IS 'Master data tables for sites, vehicles, employees, etc.';
COMMENT ON SCHEMA operations IS 'Operational data for production, maintenance, fuel, etc.';
COMMENT ON SCHEMA human_resources IS 'HR related tables for attendance, payroll, training, etc.';
COMMENT ON SCHEMA finance IS 'Financial data for expenses, billing, procurement, etc.';
COMMENT ON SCHEMA analytics IS 'Analytics and reporting tables';
COMMENT ON SCHEMA audit IS 'Audit trails and system logs';
