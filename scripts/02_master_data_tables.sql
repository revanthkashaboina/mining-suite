-- Master Data Tables for Mining ERP System
-- Contains all foundational data entities

SET search_path TO master_data, public;

-- Departments table
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    parent_department_id UUID REFERENCES departments(id),
    head_employee_id UUID, -- Will be linked after employees table creation
    cost_center_code VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Cost Centers table
CREATE TABLE cost_centers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    department_id UUID REFERENCES departments(id),
    budget_allocated DECIMAL(15,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Mine Sites table
CREATE TABLE mine_sites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    site_type VARCHAR(50), -- limestone, coal, quarry, etc.
    location_address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    area_hectares DECIMAL(10,2),
    operational_status VARCHAR(20) DEFAULT 'active',
    site_manager_id UUID, -- Will be linked after employees table
    contact_phone VARCHAR(20),
    contact_email VARCHAR(100),
    license_number VARCHAR(50),
    license_expiry_date DATE,
    environmental_clearance VARCHAR(50),
    dgms_approval VARCHAR(50),
    established_date DATE,
    closure_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Employees table
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    middle_name VARCHAR(50),
    date_of_birth DATE,
    gender VARCHAR(10),
    phone_primary VARCHAR(20),
    phone_secondary VARCHAR(20),
    email VARCHAR(100),
    address_line1 TEXT,
    address_line2 TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    aadhar_number VARCHAR(12),
    pan_number VARCHAR(10),
    bank_account_number VARCHAR(30),
    bank_ifsc_code VARCHAR(11),
    bank_name VARCHAR(100),
    department_id UUID REFERENCES departments(id),
    designation VARCHAR(100),
    employee_type VARCHAR(20), -- permanent, contract, casual
    employment_status employee_status DEFAULT 'active',
    joining_date DATE NOT NULL,
    confirmation_date DATE,
    resignation_date DATE,
    last_working_date DATE,
    basic_salary DECIMAL(10,2),
    primary_site_id UUID REFERENCES mine_sites(id),
    reporting_manager_id UUID REFERENCES employees(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Contractors table
CREATE TABLE contractors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contractor_code VARCHAR(20) UNIQUE NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    contact_person_name VARCHAR(100),
    contact_person_designation VARCHAR(100),
    phone_primary VARCHAR(20),
    phone_secondary VARCHAR(20),
    email VARCHAR(100),
    address_line1 TEXT,
    address_line2 TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    gst_number VARCHAR(15),
    pan_number VARCHAR(10),
    contractor_license VARCHAR(50),
    license_expiry_date DATE,
    contract_start_date DATE,
    contract_end_date DATE,
    contract_value DECIMAL(15,2),
    primary_site_id UUID REFERENCES mine_sites(id),
    services_provided TEXT[],
    payment_terms TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Clients table
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_code VARCHAR(20) UNIQUE NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    contact_person_name VARCHAR(100),
    contact_person_designation VARCHAR(100),
    phone_primary VARCHAR(20),
    phone_secondary VARCHAR(20),
    email VARCHAR(100),
    address_line1 TEXT,
    address_line2 TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    gst_number VARCHAR(15),
    pan_number VARCHAR(10),
    contract_start_date DATE,
    contract_end_date DATE,
    contract_value DECIMAL(15,2),
    billing_address TEXT,
    payment_terms TEXT,
    credit_limit DECIMAL(15,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Vehicles table
CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_number VARCHAR(20) UNIQUE NOT NULL,
    vehicle_type VARCHAR(50) NOT NULL, -- dumper, excavator, dozer, etc.
    make VARCHAR(50),
    model VARCHAR(50),
    year_of_manufacture INTEGER,
    engine_number VARCHAR(50),
    chassis_number VARCHAR(50),
    fuel_type VARCHAR(20), -- diesel, petrol, electric
    fuel_tank_capacity DECIMAL(8,2),
    seating_capacity INTEGER,
    load_capacity DECIMAL(10,2),
    purchase_date DATE,
    purchase_cost DECIMAL(12,2),
    insurance_policy_number VARCHAR(50),
    insurance_expiry_date DATE,
    fitness_certificate_number VARCHAR(50),
    fitness_expiry_date DATE,
    pollution_certificate_number VARCHAR(50),
    pollution_expiry_date DATE,
    assigned_site_id UUID REFERENCES mine_sites(id),
    assigned_operator_id UUID REFERENCES employees(id),
    current_status vehicle_status DEFAULT 'active',
    current_location VARCHAR(100),
    odometer_reading DECIMAL(10,2),
    engine_hours DECIMAL(10,2),
    last_service_date DATE,
    next_service_due_date DATE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Spare Parts Catalog table
CREATE TABLE spare_parts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    part_code VARCHAR(30) UNIQUE NOT NULL,
    part_name VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50), -- engine, hydraulic, electrical, etc.
    subcategory VARCHAR(50),
    unit_of_measurement VARCHAR(20), -- nos, kg, ltr, etc.
    standard_cost DECIMAL(10,2),
    reorder_level INTEGER,
    maximum_stock_level INTEGER,
    compatible_vehicle_types TEXT[], -- array of vehicle types
    supplier_part_number VARCHAR(50),
    hsn_code VARCHAR(10),
    warranty_period_months INTEGER,
    is_consumable BOOLEAN DEFAULT false,
    is_critical BOOLEAN DEFAULT false,
    storage_location VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Add foreign key constraints that reference employees (circular dependency resolution)
ALTER TABLE departments ADD CONSTRAINT fk_departments_head_employee 
    FOREIGN KEY (head_employee_id) REFERENCES employees(id);

ALTER TABLE mine_sites ADD CONSTRAINT fk_mine_sites_manager 
    FOREIGN KEY (site_manager_id) REFERENCES employees(id);

-- Create indexes for better performance
CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_employees_site ON employees(primary_site_id);
CREATE INDEX idx_employees_manager ON employees(reporting_manager_id);
CREATE INDEX idx_employees_status ON employees(employment_status);
CREATE INDEX idx_employees_code ON employees(employee_code);

CREATE INDEX idx_vehicles_site ON vehicles(assigned_site_id);
CREATE INDEX idx_vehicles_operator ON vehicles(assigned_operator_id);
CREATE INDEX idx_vehicles_status ON vehicles(current_status);
CREATE INDEX idx_vehicles_type ON vehicles(vehicle_type);

CREATE INDEX idx_contractors_site ON contractors(primary_site_id);
CREATE INDEX idx_contractors_active ON contractors(is_active);

CREATE INDEX idx_spare_parts_category ON spare_parts(category);
CREATE INDEX idx_spare_parts_code ON spare_parts(part_code);

CREATE INDEX idx_mine_sites_status ON mine_sites(operational_status);
CREATE INDEX idx_mine_sites_type ON mine_sites(site_type);

-- Add update triggers for all tables
CREATE TRIGGER update_departments_updated_at BEFORE UPDATE ON departments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cost_centers_updated_at BEFORE UPDATE ON cost_centers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mine_sites_updated_at BEFORE UPDATE ON mine_sites
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contractors_updated_at BEFORE UPDATE ON contractors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vehicles_updated_at BEFORE UPDATE ON vehicles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_spare_parts_updated_at BEFORE UPDATE ON spare_parts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add audit triggers for all master data tables
CREATE TRIGGER audit_departments AFTER INSERT OR UPDATE OR DELETE ON departments
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_employees AFTER INSERT OR UPDATE OR DELETE ON employees
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_vehicles AFTER INSERT OR UPDATE OR DELETE ON vehicles
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_contractors AFTER INSERT OR UPDATE OR DELETE ON contractors
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_clients AFTER INSERT OR UPDATE OR DELETE ON clients
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Add table comments
COMMENT ON TABLE departments IS 'Organizational departments and hierarchy';
COMMENT ON TABLE cost_centers IS 'Cost allocation centers for financial tracking';
COMMENT ON TABLE mine_sites IS 'Mining site locations and operational details';
COMMENT ON TABLE employees IS 'Employee master data with personal and employment details';
COMMENT ON TABLE contractors IS 'Contractor and vendor master data';
COMMENT ON TABLE clients IS 'Client and customer master data';
COMMENT ON TABLE vehicles IS 'Fleet vehicles and equipment master data';
COMMENT ON TABLE spare_parts IS 'Spare parts catalog with inventory details';
