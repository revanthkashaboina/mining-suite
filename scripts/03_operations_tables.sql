-- Operations Tables for Mining ERP System
-- Contains all operational data for production, maintenance, fuel management, etc.

SET search_path TO operations, master_data, public;

-- Shift Operations table
CREATE TABLE shift_operations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shift_date DATE NOT NULL,
    shift_type shift_type NOT NULL,
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    shift_supervisor_id UUID REFERENCES master_data.employees(id),
    start_time TIME,
    end_time TIME,
    weather_conditions VARCHAR(100),
    operational_notes TEXT,
    total_employees_present INTEGER,
    total_vehicles_operational INTEGER,
    shift_status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Production Records table
CREATE TABLE production_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    production_date DATE NOT NULL,
    shift_id UUID REFERENCES shift_operations(id),
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    vehicle_id UUID NOT NULL REFERENCES master_data.vehicles(id),
    operator_id UUID NOT NULL REFERENCES master_data.employees(id),
    material_type VARCHAR(50), -- limestone, coal, overburden, etc.
    quantity_produced DECIMAL(10,2) NOT NULL,
    unit_of_measurement VARCHAR(20), -- tons, cubic meters, etc.
    loading_location VARCHAR(100),
    dumping_location VARCHAR(100),
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    total_trips INTEGER,
    distance_traveled DECIMAL(8,2),
    fuel_consumed DECIMAL(8,2),
    remarks TEXT,
    quality_grade VARCHAR(20),
    client_id UUID REFERENCES master_data.clients(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Fuel Stock table
CREATE TABLE fuel_stock (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    fuel_type VARCHAR(20) NOT NULL, -- diesel, petrol
    opening_stock DECIMAL(10,2),
    received_quantity DECIMAL(10,2),
    consumed_quantity DECIMAL(10,2),
    closing_stock DECIMAL(10,2),
    stock_date DATE NOT NULL,
    supplier_name VARCHAR(100),
    purchase_rate DECIMAL(8,2),
    invoice_number VARCHAR(50),
    invoice_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Fuel Transactions table
CREATE TABLE fuel_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_date DATE NOT NULL,
    transaction_time TIME,
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    vehicle_id UUID NOT NULL REFERENCES master_data.vehicles(id),
    operator_id UUID REFERENCES master_data.employees(id),
    fuel_type VARCHAR(20) NOT NULL,
    quantity_filled DECIMAL(8,2) NOT NULL,
    rate_per_liter DECIMAL(6,2),
    total_amount DECIMAL(10,2),
    odometer_reading DECIMAL(10,2),
    fuel_efficiency DECIMAL(6,2), -- km per liter
    attendant_id UUID REFERENCES master_data.employees(id),
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Maintenance Schedules table
CREATE TABLE maintenance_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_id UUID NOT NULL REFERENCES master_data.vehicles(id),
    maintenance_type maintenance_type NOT NULL,
    scheduled_date DATE NOT NULL,
    scheduled_hours INTEGER, -- engine hours based maintenance
    scheduled_km INTEGER, -- kilometer based maintenance
    description TEXT,
    estimated_cost DECIMAL(10,2),
    estimated_duration_hours INTEGER,
    priority_level VARCHAR(10) DEFAULT 'medium',
    assigned_mechanic_id UUID REFERENCES master_data.employees(id),
    status VARCHAR(20) DEFAULT 'scheduled',
    created_by UUID REFERENCES master_data.employees(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Maintenance Records table
CREATE TABLE maintenance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    work_order_number VARCHAR(30) UNIQUE NOT NULL,
    schedule_id UUID REFERENCES maintenance_schedules(id),
    vehicle_id UUID NOT NULL REFERENCES master_data.vehicles(id),
    maintenance_type maintenance_type NOT NULL,
    maintenance_date DATE NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    mechanic_id UUID NOT NULL REFERENCES master_data.employees(id),
    supervisor_id UUID REFERENCES master_data.employees(id),
    description TEXT,
    work_performed TEXT,
    parts_replaced JSONB, -- JSON array of part details
    labor_hours DECIMAL(6,2),
    labor_cost DECIMAL(10,2),
    parts_cost DECIMAL(10,2),
    total_cost DECIMAL(10,2),
    odometer_reading DECIMAL(10,2),
    engine_hours DECIMAL(10,2),
    next_service_due_km DECIMAL(10,2),
    next_service_due_hours DECIMAL(10,2),
    next_service_due_date DATE,
    status VARCHAR(20) DEFAULT 'completed',
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Breakdown Incidents table
CREATE TABLE breakdown_incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_number VARCHAR(30) UNIQUE NOT NULL,
    vehicle_id UUID NOT NULL REFERENCES master_data.vehicles(id),
    incident_date DATE NOT NULL,
    incident_time TIME,
    location VARCHAR(200),
    operator_id UUID REFERENCES master_data.employees(id),
    reported_by_id UUID REFERENCES master_data.employees(id),
    problem_description TEXT NOT NULL,
    severity incident_severity DEFAULT 'medium',
    breakdown_category VARCHAR(50), -- engine, hydraulic, electrical, etc.
    immediate_action_taken TEXT,
    downtime_hours DECIMAL(6,2),
    repair_cost DECIMAL(10,2),
    parts_required TEXT,
    mechanic_assigned_id UUID REFERENCES master_data.employees(id),
    resolution_date DATE,
    resolution_description TEXT,
    status VARCHAR(20) DEFAULT 'reported',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- GPS Tracking table
CREATE TABLE gps_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_id UUID NOT NULL REFERENCES master_data.vehicles(id),
    tracking_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    speed DECIMAL(6,2), -- km/h
    direction DECIMAL(5,2), -- degrees
    altitude DECIMAL(8,2), -- meters
    odometer_reading DECIMAL(10,2),
    engine_status VARCHAR(20), -- on, off, idle
    fuel_level DECIMAL(5,2), -- percentage
    engine_temperature DECIMAL(5,2),
    location_address TEXT,
    geofence_status VARCHAR(50), -- inside_site, outside_site, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Equipment Utilization table
CREATE TABLE equipment_utilization (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_id UUID NOT NULL REFERENCES master_data.vehicles(id),
    utilization_date DATE NOT NULL,
    shift_type shift_type,
    total_available_hours DECIMAL(6,2),
    operational_hours DECIMAL(6,2),
    idle_hours DECIMAL(6,2),
    breakdown_hours DECIMAL(6,2),
    maintenance_hours DECIMAL(6,2),
    utilization_percentage DECIMAL(5,2),
    fuel_consumed DECIMAL(8,2),
    production_achieved DECIMAL(10,2),
    operator_id UUID REFERENCES master_data.employees(id),
    site_id UUID REFERENCES master_data.mine_sites(id),
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Work Orders table
CREATE TABLE work_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    work_order_number VARCHAR(30) UNIQUE NOT NULL,
    work_order_type VARCHAR(50), -- production, maintenance, transport, etc.
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    requested_by_id UUID NOT NULL REFERENCES master_data.employees(id),
    assigned_to_id UUID REFERENCES master_data.employees(id),
    priority_level VARCHAR(10) DEFAULT 'medium',
    work_description TEXT NOT NULL,
    scheduled_start_date DATE,
    scheduled_end_date DATE,
    actual_start_date DATE,
    actual_end_date DATE,
    estimated_hours DECIMAL(6,2),
    actual_hours DECIMAL(6,2),
    estimated_cost DECIMAL(10,2),
    actual_cost DECIMAL(10,2),
    materials_required TEXT,
    equipment_required TEXT,
    safety_requirements TEXT,
    status approval_status DEFAULT 'pending',
    completion_notes TEXT,
    approved_by_id UUID REFERENCES master_data.employees(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Quality Checks table
CREATE TABLE quality_checks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    check_date DATE NOT NULL,
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    material_type VARCHAR(50),
    sample_location VARCHAR(100),
    sample_quantity DECIMAL(8,2),
    tested_by_id UUID REFERENCES master_data.employees(id),
    test_parameters JSONB, -- JSON object with various test results
    quality_grade VARCHAR(20),
    pass_fail_status VARCHAR(10),
    remarks TEXT,
    client_id UUID REFERENCES master_data.clients(id),
    production_record_id UUID REFERENCES production_records(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Environmental Monitoring table
CREATE TABLE environmental_monitoring (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    monitoring_date DATE NOT NULL,
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    parameter_type VARCHAR(50), -- air_quality, water_quality, noise_level, etc.
    measurement_location VARCHAR(100),
    measured_value DECIMAL(10,4),
    unit_of_measurement VARCHAR(20),
    standard_limit DECIMAL(10,4),
    compliance_status VARCHAR(20), -- compliant, non_compliant
    monitoring_equipment VARCHAR(100),
    monitored_by_id UUID REFERENCES master_data.employees(id),
    weather_conditions VARCHAR(100),
    remarks TEXT,
    corrective_action_required BOOLEAN DEFAULT false,
    corrective_action_taken TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX idx_production_records_date ON production_records(production_date);
CREATE INDEX idx_production_records_site ON production_records(site_id);
CREATE INDEX idx_production_records_vehicle ON production_records(vehicle_id);
CREATE INDEX idx_production_records_operator ON production_records(operator_id);

CREATE INDEX idx_fuel_transactions_date ON fuel_transactions(transaction_date);
CREATE INDEX idx_fuel_transactions_vehicle ON fuel_transactions(vehicle_id);
CREATE INDEX idx_fuel_transactions_site ON fuel_transactions(site_id);

CREATE INDEX idx_maintenance_records_vehicle ON maintenance_records(vehicle_id);
CREATE INDEX idx_maintenance_records_date ON maintenance_records(maintenance_date);
CREATE INDEX idx_maintenance_records_type ON maintenance_records(maintenance_type);

CREATE INDEX idx_gps_tracking_vehicle ON gps_tracking(vehicle_id);
CREATE INDEX idx_gps_tracking_datetime ON gps_tracking(tracking_datetime);

CREATE INDEX idx_breakdown_incidents_vehicle ON breakdown_incidents(vehicle_id);
CREATE INDEX idx_breakdown_incidents_date ON breakdown_incidents(incident_date);
CREATE INDEX idx_breakdown_incidents_status ON breakdown_incidents(status);

CREATE INDEX idx_work_orders_site ON work_orders(site_id);
CREATE INDEX idx_work_orders_status ON work_orders(status);
CREATE INDEX idx_work_orders_date ON work_orders(scheduled_start_date);

-- Add update triggers for all operations tables
CREATE TRIGGER update_shift_operations_updated_at BEFORE UPDATE ON shift_operations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_production_records_updated_at BEFORE UPDATE ON production_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fuel_stock_updated_at BEFORE UPDATE ON fuel_stock
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fuel_transactions_updated_at BEFORE UPDATE ON fuel_transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_schedules_updated_at BEFORE UPDATE ON maintenance_schedules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_records_updated_at BEFORE UPDATE ON maintenance_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_breakdown_incidents_updated_at BEFORE UPDATE ON breakdown_incidents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_equipment_utilization_updated_at BEFORE UPDATE ON equipment_utilization
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_work_orders_updated_at BEFORE UPDATE ON work_orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quality_checks_updated_at BEFORE UPDATE ON quality_checks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_environmental_monitoring_updated_at BEFORE UPDATE ON environmental_monitoring
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add audit triggers for critical operations tables
CREATE TRIGGER audit_production_records AFTER INSERT OR UPDATE OR DELETE ON production_records
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_fuel_transactions AFTER INSERT OR UPDATE OR DELETE ON fuel_transactions
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_maintenance_records AFTER INSERT OR UPDATE OR DELETE ON maintenance_records
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_breakdown_incidents AFTER INSERT OR UPDATE OR DELETE ON breakdown_incidents
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Add table comments
COMMENT ON TABLE shift_operations IS 'Daily shift operations and supervision details';
COMMENT ON TABLE production_records IS 'Production tracking with vehicle and operator details';
COMMENT ON TABLE fuel_stock IS 'Site-wise fuel inventory management';
COMMENT ON TABLE fuel_transactions IS 'Vehicle fuel consumption tracking';
COMMENT ON TABLE maintenance_schedules IS 'Preventive maintenance scheduling';
COMMENT ON TABLE maintenance_records IS 'Maintenance work order execution records';
COMMENT ON TABLE breakdown_incidents IS 'Equipment breakdown and incident tracking';
COMMENT ON TABLE gps_tracking IS 'Real-time vehicle location and status tracking';
COMMENT ON TABLE equipment_utilization IS 'Daily equipment utilization analysis';
COMMENT ON TABLE work_orders IS 'General work order management system';
COMMENT ON TABLE quality_checks IS 'Material quality testing and compliance';
COMMENT ON TABLE environmental_monitoring IS 'Environmental compliance monitoring';
