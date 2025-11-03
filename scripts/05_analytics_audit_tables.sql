-- Analytics and Audit Tables for Mining ERP System
-- Contains analytics aggregation tables and additional audit/system tables

SET search_path TO analytics, audit, master_data, operations, human_resources, finance, public;

-- ============================================
-- ANALYTICS SCHEMA TABLES
-- ============================================

-- Production Analytics table (aggregated daily production data)
CREATE TABLE analytics.production_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_date DATE NOT NULL,
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    material_type VARCHAR(50),
    total_production DECIMAL(12,2),
    total_trips INTEGER,
    total_vehicles_used INTEGER,
    total_operators INTEGER,
    average_production_per_vehicle DECIMAL(10,2),
    average_production_per_operator DECIMAL(10,2),
    total_fuel_consumed DECIMAL(10,2),
    fuel_efficiency DECIMAL(8,4), -- production per liter
    total_operational_hours DECIMAL(8,2),
    productivity_rate DECIMAL(8,4), -- production per hour
    weather_impact_factor DECIMAL(4,2),
    equipment_availability_percentage DECIMAL(5,2),
    target_production DECIMAL(12,2),
    achievement_percentage DECIMAL(5,2),
    variance_amount DECIMAL(12,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Cost Analytics table (aggregated cost analysis)
CREATE TABLE analytics.cost_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_date DATE NOT NULL,
    analysis_period VARCHAR(20), -- daily, weekly, monthly, quarterly
    site_id UUID REFERENCES master_data.mine_sites(id),
    cost_center_id UUID REFERENCES master_data.cost_centers(id),
    vehicle_id UUID REFERENCES master_data.vehicles(id),
    total_fuel_cost DECIMAL(12,2),
    total_maintenance_cost DECIMAL(12,2),
    total_labor_cost DECIMAL(12,2),
    total_parts_cost DECIMAL(12,2),
    total_operational_cost DECIMAL(15,2),
    cost_per_ton DECIMAL(8,2),
    cost_per_hour DECIMAL(8,2),
    budget_allocated DECIMAL(15,2),
    budget_utilized DECIMAL(15,2),
    budget_variance DECIMAL(15,2),
    budget_variance_percentage DECIMAL(5,2),
    cost_trend VARCHAR(20), -- increasing, decreasing, stable
    efficiency_rating VARCHAR(20), -- excellent, good, average, poor
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Equipment Analytics table (equipment performance metrics)
CREATE TABLE analytics.equipment_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_date DATE NOT NULL,
    vehicle_id UUID NOT NULL REFERENCES master_data.vehicles(id),
    site_id UUID REFERENCES master_data.mine_sites(id),
    total_operational_hours DECIMAL(8,2),
    total_idle_hours DECIMAL(8,2),
    total_breakdown_hours DECIMAL(8,2),
    total_maintenance_hours DECIMAL(8,2),
    availability_percentage DECIMAL(5,2),
    utilization_percentage DECIMAL(5,2),
    efficiency_percentage DECIMAL(5,2),
    total_production DECIMAL(10,2),
    fuel_consumed DECIMAL(8,2),
    fuel_efficiency DECIMAL(6,2),
    maintenance_cost DECIMAL(10,2),
    breakdown_incidents INTEGER,
    mtbf_hours DECIMAL(8,2), -- Mean Time Between Failures
    mttr_hours DECIMAL(6,2), -- Mean Time To Repair
    oee_percentage DECIMAL(5,2), -- Overall Equipment Effectiveness
    performance_rating VARCHAR(20),
    maintenance_due_alerts INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Safety KPIs table (safety key performance indicators)
CREATE TABLE analytics.safety_kpis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_date DATE NOT NULL,
    analysis_period VARCHAR(20), -- daily, weekly, monthly, quarterly
    site_id UUID REFERENCES master_data.mine_sites(id),
    total_incidents INTEGER,
    high_severity_incidents INTEGER,
    medium_severity_incidents INTEGER,
    low_severity_incidents INTEGER,
    near_miss_incidents INTEGER,
    lost_time_incidents INTEGER,
    total_man_hours DECIMAL(10,2),
    ltifr DECIMAL(8,4), -- Lost Time Injury Frequency Rate
    trifr DECIMAL(8,4), -- Total Recordable Injury Frequency Rate
    severity_rate DECIMAL(8,4),
    incident_rate DECIMAL(8,4),
    days_without_incident INTEGER,
    safety_training_hours DECIMAL(8,2),
    safety_compliance_percentage DECIMAL(5,2),
    safety_audit_score DECIMAL(5,2),
    corrective_actions_pending INTEGER,
    corrective_actions_completed INTEGER,
    safety_trend VARCHAR(20), -- improving, declining, stable
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- HR Analytics table (human resources metrics)
CREATE TABLE analytics.hr_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_date DATE NOT NULL,
    analysis_period VARCHAR(20),
    site_id UUID REFERENCES master_data.mine_sites(id),
    department_id UUID REFERENCES master_data.departments(id),
    total_employees INTEGER,
    present_employees INTEGER,
    absent_employees INTEGER,
    attendance_percentage DECIMAL(5,2),
    overtime_hours DECIMAL(8,2),
    total_payroll_cost DECIMAL(12,2),
    average_salary DECIMAL(10,2),
    training_hours DECIMAL(8,2),
    training_cost DECIMAL(10,2),
    employee_turnover_rate DECIMAL(5,2),
    new_joinings INTEGER,
    resignations INTEGER,
    performance_rating_average DECIMAL(3,2),
    canteen_utilization_percentage DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Financial Analytics table (financial performance metrics)
CREATE TABLE analytics.financial_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_date DATE NOT NULL,
    analysis_period VARCHAR(20),
    site_id UUID REFERENCES master_data.mine_sites(id),
    total_revenue DECIMAL(15,2),
    total_expenses DECIMAL(15,2),
    gross_profit DECIMAL(15,2),
    profit_margin_percentage DECIMAL(5,2),
    revenue_per_ton DECIMAL(8,2),
    cost_per_ton DECIMAL(8,2),
    accounts_receivable DECIMAL(15,2),
    accounts_payable DECIMAL(15,2),
    cash_flow DECIMAL(15,2),
    inventory_value DECIMAL(12,2),
    inventory_turnover_ratio DECIMAL(6,2),
    debt_to_equity_ratio DECIMAL(6,4),
    current_ratio DECIMAL(6,2),
    roa_percentage DECIMAL(5,2), -- Return on Assets
    roe_percentage DECIMAL(5,2), -- Return on Equity
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Environmental Analytics table (environmental compliance metrics)
CREATE TABLE analytics.environmental_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_date DATE NOT NULL,
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    air_quality_index DECIMAL(6,2),
    water_quality_index DECIMAL(6,2),
    noise_level_average DECIMAL(6,2),
    dust_emission_level DECIMAL(8,4),
    water_consumption DECIMAL(10,2),
    energy_consumption DECIMAL(10,2),
    waste_generated DECIMAL(8,2),
    waste_recycled DECIMAL(8,2),
    carbon_footprint DECIMAL(10,4),
    compliance_violations INTEGER,
    environmental_incidents INTEGER,
    restoration_area_hectares DECIMAL(8,2),
    tree_plantation_count INTEGER,
    environmental_compliance_score DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- ADDITIONAL AUDIT SCHEMA TABLES
-- ============================================

-- Data Quality Audit table
CREATE TABLE audit.data_quality_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    audit_date DATE NOT NULL,
    table_name VARCHAR(100) NOT NULL,
    total_records BIGINT,
    null_value_count BIGINT,
    duplicate_count BIGINT,
    invalid_data_count BIGINT,
    data_quality_score DECIMAL(5,2),
    issues_identified TEXT[],
    corrective_actions TEXT,
    audit_status VARCHAR(20) DEFAULT 'completed',
    audited_by_id UUID REFERENCES master_data.employees(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- System Performance Audit table
CREATE TABLE audit.system_performance_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    audit_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    server_name VARCHAR(100),
    cpu_usage_percentage DECIMAL(5,2),
    memory_usage_percentage DECIMAL(5,2),
    disk_usage_percentage DECIMAL(5,2),
    database_size_gb DECIMAL(8,2),
    active_connections INTEGER,
    query_response_time_ms DECIMAL(8,2),
    backup_status VARCHAR(20),
    last_backup_datetime TIMESTAMP WITH TIME ZONE,
    system_uptime_hours DECIMAL(10,2),
    error_count INTEGER,
    warning_count INTEGER,
    performance_score DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User Activity Audit table
CREATE TABLE audit.user_activity_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES master_data.employees(id),
    activity_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    activity_type VARCHAR(50), -- login, logout, create, update, delete, view
    module_name VARCHAR(50),
    table_affected VARCHAR(100),
    record_id UUID,
    ip_address INET,
    user_agent TEXT,
    session_id UUID,
    duration_minutes INTEGER,
    success_status BOOLEAN DEFAULT true,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Backup and Recovery Audit table
CREATE TABLE audit.backup_recovery_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    backup_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    backup_type VARCHAR(20), -- full, incremental, differential
    backup_size_gb DECIMAL(8,2),
    backup_duration_minutes INTEGER,
    backup_location TEXT,
    backup_status VARCHAR(20), -- success, failed, partial
    compression_ratio DECIMAL(5,2),
    verification_status VARCHAR(20),
    retention_period_days INTEGER,
    recovery_tested BOOLEAN DEFAULT false,
    recovery_test_date DATE,
    recovery_test_status VARCHAR(20),
    initiated_by VARCHAR(100), -- system, manual
    error_details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Compliance Audit table
CREATE TABLE audit.compliance_audit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    audit_date DATE NOT NULL,
    compliance_type VARCHAR(50), -- dgms, environmental, safety, financial
    site_id UUID REFERENCES master_data.mine_sites(id),
    auditor_name VARCHAR(100),
    audit_scope TEXT,
    findings TEXT,
    non_compliance_issues TEXT[],
    recommendations TEXT,
    compliance_score DECIMAL(5,2),
    audit_status VARCHAR(20) DEFAULT 'completed',
    follow_up_required BOOLEAN DEFAULT false,
    follow_up_date DATE,
    certificate_issued BOOLEAN DEFAULT false,
    certificate_number VARCHAR(50),
    certificate_expiry_date DATE,
    created_by_id UUID REFERENCES master_data.employees(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for analytics tables
CREATE INDEX idx_production_analytics_date ON analytics.production_analytics(analysis_date);
CREATE INDEX idx_production_analytics_site ON analytics.production_analytics(site_id);

CREATE INDEX idx_cost_analytics_date ON analytics.cost_analytics(analysis_date);
CREATE INDEX idx_cost_analytics_site ON analytics.cost_analytics(site_id);
CREATE INDEX idx_cost_analytics_period ON analytics.cost_analytics(analysis_period);

CREATE INDEX idx_equipment_analytics_date ON analytics.equipment_analytics(analysis_date);
CREATE INDEX idx_equipment_analytics_vehicle ON analytics.equipment_analytics(vehicle_id);

CREATE INDEX idx_safety_kpis_date ON analytics.safety_kpis(analysis_date);
CREATE INDEX idx_safety_kpis_site ON analytics.safety_kpis(site_id);

CREATE INDEX idx_hr_analytics_date ON analytics.hr_analytics(analysis_date);
CREATE INDEX idx_hr_analytics_site ON analytics.hr_analytics(site_id);

CREATE INDEX idx_financial_analytics_date ON analytics.financial_analytics(analysis_date);
CREATE INDEX idx_financial_analytics_site ON analytics.financial_analytics(site_id);

CREATE INDEX idx_environmental_analytics_date ON analytics.environmental_analytics(analysis_date);
CREATE INDEX idx_environmental_analytics_site ON analytics.environmental_analytics(site_id);

-- Create indexes for audit tables
CREATE INDEX idx_data_quality_audit_date ON audit.data_quality_audit(audit_date);
CREATE INDEX idx_data_quality_audit_table ON audit.data_quality_audit(table_name);

CREATE INDEX idx_system_performance_audit_datetime ON audit.system_performance_audit(audit_datetime);
CREATE INDEX idx_system_performance_audit_server ON audit.system_performance_audit(server_name);

CREATE INDEX idx_user_activity_audit_user ON audit.user_activity_audit(user_id);
CREATE INDEX idx_user_activity_audit_datetime ON audit.user_activity_audit(activity_datetime);
CREATE INDEX idx_user_activity_audit_type ON audit.user_activity_audit(activity_type);

CREATE INDEX idx_backup_recovery_audit_datetime ON audit.backup_recovery_audit(backup_datetime);
CREATE INDEX idx_backup_recovery_audit_status ON audit.backup_recovery_audit(backup_status);

CREATE INDEX idx_compliance_audit_date ON audit.compliance_audit(audit_date);
CREATE INDEX idx_compliance_audit_type ON audit.compliance_audit(compliance_type);
CREATE INDEX idx_compliance_audit_site ON audit.compliance_audit(site_id);

-- Add update triggers for analytics tables
CREATE TRIGGER update_production_analytics_updated_at BEFORE UPDATE ON analytics.production_analytics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cost_analytics_updated_at BEFORE UPDATE ON analytics.cost_analytics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_equipment_analytics_updated_at BEFORE UPDATE ON analytics.equipment_analytics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_safety_kpis_updated_at BEFORE UPDATE ON analytics.safety_kpis
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hr_analytics_updated_at BEFORE UPDATE ON analytics.hr_analytics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_financial_analytics_updated_at BEFORE UPDATE ON analytics.financial_analytics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_environmental_analytics_updated_at BEFORE UPDATE ON analytics.environmental_analytics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_compliance_audit_updated_at BEFORE UPDATE ON audit.compliance_audit
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add table comments
COMMENT ON TABLE analytics.production_analytics IS 'Aggregated daily production performance metrics';
COMMENT ON TABLE analytics.cost_analytics IS 'Cost analysis and budget variance tracking';
COMMENT ON TABLE analytics.equipment_analytics IS 'Equipment performance and utilization metrics';
COMMENT ON TABLE analytics.safety_kpis IS 'Safety key performance indicators and trends';
COMMENT ON TABLE analytics.hr_analytics IS 'Human resources metrics and workforce analytics';
COMMENT ON TABLE analytics.financial_analytics IS 'Financial performance and profitability metrics';
COMMENT ON TABLE analytics.environmental_analytics IS 'Environmental compliance and sustainability metrics';
COMMENT ON TABLE audit.data_quality_audit IS 'Data quality assessment and validation results';
COMMENT ON TABLE audit.system_performance_audit IS 'System performance monitoring and health checks';
COMMENT ON TABLE audit.user_activity_audit IS 'User activity tracking and security monitoring';
COMMENT ON TABLE audit.backup_recovery_audit IS 'Backup and disaster recovery audit trail';
COMMENT ON TABLE audit.compliance_audit IS 'Regulatory compliance audit records';

-- Create views for common analytics queries
CREATE VIEW analytics.daily_production_summary AS
SELECT 
    analysis_date,
    site_id,
    SUM(total_production) as total_daily_production,
    AVG(achievement_percentage) as avg_achievement_percentage,
    SUM(total_fuel_consumed) as total_fuel_consumed,
    AVG(productivity_rate) as avg_productivity_rate
FROM analytics.production_analytics
GROUP BY analysis_date, site_id;

CREATE VIEW analytics.monthly_cost_summary AS
SELECT 
    DATE_TRUNC('month', analysis_date) as month,
    site_id,
    SUM(total_operational_cost) as monthly_operational_cost,
    AVG(cost_per_ton) as avg_cost_per_ton,
    AVG(budget_variance_percentage) as avg_budget_variance
FROM analytics.cost_analytics
WHERE analysis_period = 'monthly'
GROUP BY DATE_TRUNC('month', analysis_date), site_id;

CREATE VIEW analytics.equipment_performance_summary AS
SELECT 
    vehicle_id,
    AVG(availability_percentage) as avg_availability,
    AVG(utilization_percentage) as avg_utilization,
    AVG(efficiency_percentage) as avg_efficiency,
    AVG(oee_percentage) as avg_oee,
    SUM(breakdown_incidents) as total_breakdowns
FROM analytics.equipment_analytics
GROUP BY vehicle_id;

-- Grant appropriate permissions (adjust as needed for your security model)
-- GRANT SELECT ON ALL TABLES IN SCHEMA analytics TO analytics_user;
-- GRANT SELECT ON ALL TABLES IN SCHEMA audit TO audit_user;
