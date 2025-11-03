-- HR and Finance Tables for Mining ERP System
-- Contains HR, Payroll, Procurement, and Financial data

SET search_path TO human_resources, finance, master_data, operations, public;

-- ============================================
-- HUMAN RESOURCES SCHEMA TABLES
-- ============================================

-- Attendance Records table
CREATE TABLE human_resources.attendance_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES master_data.employees(id),
    attendance_date DATE NOT NULL,
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    shift_type shift_type,
    check_in_time TIMESTAMP WITH TIME ZONE,
    check_out_time TIMESTAMP WITH TIME ZONE,
    total_hours DECIMAL(4,2),
    overtime_hours DECIMAL(4,2),
    break_hours DECIMAL(4,2),
    attendance_status VARCHAR(20), -- present, absent, half_day, leave
    leave_type VARCHAR(30), -- casual, sick, earned, maternity, etc.
    marked_by_id UUID REFERENCES master_data.employees(id),
    remarks TEXT,
    is_holiday BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(employee_id, attendance_date)
);

-- Payroll table
CREATE TABLE human_resources.payroll (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES master_data.employees(id),
    pay_period_start DATE NOT NULL,
    pay_period_end DATE NOT NULL,
    basic_salary DECIMAL(10,2),
    hra DECIMAL(10,2),
    transport_allowance DECIMAL(8,2),
    food_allowance DECIMAL(8,2),
    other_allowances DECIMAL(10,2),
    gross_salary DECIMAL(12,2),
    pf_deduction DECIMAL(8,2),
    esi_deduction DECIMAL(8,2),
    professional_tax DECIMAL(6,2),
    income_tax DECIMAL(10,2),
    loan_deduction DECIMAL(10,2),
    canteen_deduction DECIMAL(6,2),
    other_deductions DECIMAL(10,2),
    total_deductions DECIMAL(12,2),
    net_salary DECIMAL(12,2),
    working_days INTEGER,
    present_days INTEGER,
    absent_days INTEGER,
    overtime_hours DECIMAL(6,2),
    overtime_amount DECIMAL(8,2),
    bonus_amount DECIMAL(8,2),
    incentive_amount DECIMAL(8,2),
    processed_by_id UUID REFERENCES master_data.employees(id),
    processed_date DATE,
    payment_status VARCHAR(20) DEFAULT 'pending',
    payment_date DATE,
    payment_reference VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Canteen Transactions table
CREATE TABLE human_resources.canteen_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES master_data.employees(id),
    transaction_date DATE NOT NULL,
    transaction_time TIME,
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    meal_type VARCHAR(20), -- breakfast, lunch, dinner, snacks
    item_name VARCHAR(100),
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(6,2),
    total_amount DECIMAL(8,2),
    payment_mode VARCHAR(20), -- cash, deduction, coupon
    served_by_id UUID REFERENCES master_data.employees(id),
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Training Records table
CREATE TABLE human_resources.training_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES master_data.employees(id),
    training_program VARCHAR(200) NOT NULL,
    training_category VARCHAR(50), -- safety, technical, soft_skills, compliance
    training_provider VARCHAR(100),
    training_start_date DATE,
    training_end_date DATE,
    training_duration_hours INTEGER,
    training_location VARCHAR(100),
    trainer_name VARCHAR(100),
    training_cost DECIMAL(10,2),
    certification_obtained VARCHAR(100),
    certificate_number VARCHAR(50),
    certificate_expiry_date DATE,
    training_status VARCHAR(20) DEFAULT 'scheduled',
    assessment_score DECIMAL(5,2),
    pass_fail_status VARCHAR(10),
    remarks TEXT,
    created_by_id UUID REFERENCES master_data.employees(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Safety Incidents table
CREATE TABLE human_resources.safety_incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_number VARCHAR(30) UNIQUE NOT NULL,
    incident_date DATE NOT NULL,
    incident_time TIME,
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    location_description TEXT,
    incident_type VARCHAR(50), -- accident, near_miss, unsafe_condition, etc.
    severity incident_severity DEFAULT 'low',
    injured_person_id UUID REFERENCES master_data.employees(id),
    injured_person_name VARCHAR(100), -- for non-employees
    injury_type VARCHAR(100),
    body_part_affected VARCHAR(100),
    incident_description TEXT NOT NULL,
    immediate_cause TEXT,
    root_cause TEXT,
    reported_by_id UUID NOT NULL REFERENCES master_data.employees(id),
    investigated_by_id UUID REFERENCES master_data.employees(id),
    witness_details TEXT,
    corrective_actions TEXT,
    preventive_actions TEXT,
    medical_treatment_required BOOLEAN DEFAULT false,
    hospital_name VARCHAR(100),
    doctor_name VARCHAR(100),
    days_lost INTEGER DEFAULT 0,
    compensation_amount DECIMAL(10,2),
    dgms_reported BOOLEAN DEFAULT false,
    dgms_report_date DATE,
    status VARCHAR(20) DEFAULT 'reported',
    closed_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- ============================================
-- FINANCE SCHEMA TABLES
-- ============================================

-- Purchase Requisitions table
CREATE TABLE finance.purchase_requisitions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requisition_number VARCHAR(30) UNIQUE NOT NULL,
    requisition_date DATE NOT NULL,
    requested_by_id UUID NOT NULL REFERENCES master_data.employees(id),
    department_id UUID REFERENCES master_data.departments(id),
    site_id UUID REFERENCES master_data.mine_sites(id),
    priority_level VARCHAR(10) DEFAULT 'medium',
    required_by_date DATE,
    purpose TEXT,
    justification TEXT,
    total_estimated_amount DECIMAL(12,2),
    budget_code VARCHAR(20),
    cost_center_id UUID REFERENCES master_data.cost_centers(id),
    approval_status approval_status DEFAULT 'pending',
    approved_by_id UUID REFERENCES master_data.employees(id),
    approved_date DATE,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Purchase Requisition Items table
CREATE TABLE finance.purchase_requisition_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requisition_id UUID NOT NULL REFERENCES finance.purchase_requisitions(id) ON DELETE CASCADE,
    item_description TEXT NOT NULL,
    part_id UUID REFERENCES master_data.spare_parts(id),
    quantity DECIMAL(10,2) NOT NULL,
    unit_of_measurement VARCHAR(20),
    estimated_unit_price DECIMAL(10,2),
    estimated_total_price DECIMAL(12,2),
    specifications TEXT,
    preferred_supplier VARCHAR(100),
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Purchase Orders table
CREATE TABLE finance.purchase_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    po_number VARCHAR(30) UNIQUE NOT NULL,
    po_date DATE NOT NULL,
    requisition_id UUID REFERENCES finance.purchase_requisitions(id),
    supplier_id UUID NOT NULL REFERENCES master_data.contractors(id),
    site_id UUID REFERENCES master_data.mine_sites(id),
    delivery_address TEXT,
    delivery_date DATE,
    payment_terms TEXT,
    total_amount DECIMAL(15,2),
    tax_amount DECIMAL(12,2),
    discount_amount DECIMAL(10,2),
    net_amount DECIMAL(15,2),
    po_status VARCHAR(20) DEFAULT 'issued',
    created_by_id UUID NOT NULL REFERENCES master_data.employees(id),
    approved_by_id UUID REFERENCES master_data.employees(id),
    approved_date DATE,
    terms_conditions TEXT,
    special_instructions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Purchase Order Items table
CREATE TABLE finance.purchase_order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    po_id UUID NOT NULL REFERENCES finance.purchase_orders(id) ON DELETE CASCADE,
    item_description TEXT NOT NULL,
    part_id UUID REFERENCES master_data.spare_parts(id),
    quantity DECIMAL(10,2) NOT NULL,
    unit_of_measurement VARCHAR(20),
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(12,2) NOT NULL,
    tax_percentage DECIMAL(5,2),
    tax_amount DECIMAL(10,2),
    discount_percentage DECIMAL(5,2),
    discount_amount DECIMAL(10,2),
    net_amount DECIMAL(12,2),
    specifications TEXT,
    delivery_status VARCHAR(20) DEFAULT 'pending',
    received_quantity DECIMAL(10,2),
    received_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Inventory Transactions table
CREATE TABLE finance.inventory_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_date DATE NOT NULL,
    transaction_type VARCHAR(20), -- receipt, issue, transfer, adjustment
    part_id UUID NOT NULL REFERENCES master_data.spare_parts(id),
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    reference_number VARCHAR(50), -- PO number, issue slip number, etc.
    quantity DECIMAL(10,2) NOT NULL,
    unit_price DECIMAL(10,2),
    total_value DECIMAL(12,2),
    from_location VARCHAR(100),
    to_location VARCHAR(100),
    requested_by_id UUID REFERENCES master_data.employees(id),
    issued_by_id UUID REFERENCES master_data.employees(id),
    received_by_id UUID REFERENCES master_data.employees(id),
    vehicle_id UUID REFERENCES master_data.vehicles(id), -- for parts issued to vehicles
    work_order_id UUID REFERENCES operations.work_orders(id),
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Expense Records table
CREATE TABLE finance.expense_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    expense_date DATE NOT NULL,
    expense_category VARCHAR(50), -- fuel, maintenance, salary, utilities, etc.
    expense_subcategory VARCHAR(50),
    description TEXT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    site_id UUID REFERENCES master_data.mine_sites(id),
    cost_center_id UUID REFERENCES master_data.cost_centers(id),
    department_id UUID REFERENCES master_data.departments(id),
    vehicle_id UUID REFERENCES master_data.vehicles(id),
    employee_id UUID REFERENCES master_data.employees(id),
    supplier_id UUID REFERENCES master_data.contractors(id),
    invoice_number VARCHAR(50),
    invoice_date DATE,
    payment_method VARCHAR(20), -- cash, cheque, bank_transfer, etc.
    payment_reference VARCHAR(100),
    payment_date DATE,
    gst_amount DECIMAL(10,2),
    tds_amount DECIMAL(8,2),
    net_amount DECIMAL(12,2),
    approval_status approval_status DEFAULT 'pending',
    approved_by_id UUID REFERENCES master_data.employees(id),
    approved_date DATE,
    recorded_by_id UUID NOT NULL REFERENCES master_data.employees(id),
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Cost Allocations table
CREATE TABLE finance.cost_allocations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    allocation_date DATE NOT NULL,
    expense_record_id UUID REFERENCES finance.expense_records(id),
    cost_center_id UUID NOT NULL REFERENCES master_data.cost_centers(id),
    site_id UUID REFERENCES master_data.mine_sites(id),
    vehicle_id UUID REFERENCES master_data.vehicles(id),
    allocated_amount DECIMAL(12,2) NOT NULL,
    allocation_percentage DECIMAL(5,2),
    allocation_basis VARCHAR(50), -- direct, hours, production, etc.
    allocation_method VARCHAR(50),
    remarks TEXT,
    created_by_id UUID NOT NULL REFERENCES master_data.employees(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Client Billing table
CREATE TABLE finance.client_billing (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number VARCHAR(30) UNIQUE NOT NULL,
    invoice_date DATE NOT NULL,
    client_id UUID NOT NULL REFERENCES master_data.clients(id),
    site_id UUID NOT NULL REFERENCES master_data.mine_sites(id),
    billing_period_start DATE,
    billing_period_end DATE,
    material_type VARCHAR(50),
    quantity_billed DECIMAL(12,2),
    unit_of_measurement VARCHAR(20),
    rate_per_unit DECIMAL(10,2),
    basic_amount DECIMAL(15,2),
    gst_percentage DECIMAL(5,2),
    gst_amount DECIMAL(12,2),
    tds_percentage DECIMAL(5,2),
    tds_amount DECIMAL(10,2),
    other_charges DECIMAL(10,2),
    total_amount DECIMAL(15,2),
    net_amount DECIMAL(15,2),
    payment_terms TEXT,
    due_date DATE,
    payment_status VARCHAR(20) DEFAULT 'pending',
    payment_received_date DATE,
    payment_amount DECIMAL(15,2),
    payment_reference VARCHAR(100),
    outstanding_amount DECIMAL(15,2),
    created_by_id UUID NOT NULL REFERENCES master_data.employees(id),
    approved_by_id UUID REFERENCES master_data.employees(id),
    approved_date DATE,
    remarks TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX idx_attendance_records_employee ON human_resources.attendance_records(employee_id);
CREATE INDEX idx_attendance_records_date ON human_resources.attendance_records(attendance_date);
CREATE INDEX idx_attendance_records_site ON human_resources.attendance_records(site_id);

CREATE INDEX idx_payroll_employee ON human_resources.payroll(employee_id);
CREATE INDEX idx_payroll_period ON human_resources.payroll(pay_period_start, pay_period_end);

CREATE INDEX idx_canteen_transactions_employee ON human_resources.canteen_transactions(employee_id);
CREATE INDEX idx_canteen_transactions_date ON human_resources.canteen_transactions(transaction_date);

CREATE INDEX idx_training_records_employee ON human_resources.training_records(employee_id);
CREATE INDEX idx_training_records_category ON human_resources.training_records(training_category);

CREATE INDEX idx_safety_incidents_site ON human_resources.safety_incidents(site_id);
CREATE INDEX idx_safety_incidents_date ON human_resources.safety_incidents(incident_date);
CREATE INDEX idx_safety_incidents_severity ON human_resources.safety_incidents(severity);

CREATE INDEX idx_purchase_requisitions_status ON finance.purchase_requisitions(approval_status);
CREATE INDEX idx_purchase_requisitions_date ON finance.purchase_requisitions(requisition_date);

CREATE INDEX idx_purchase_orders_supplier ON finance.purchase_orders(supplier_id);
CREATE INDEX idx_purchase_orders_status ON finance.purchase_orders(po_status);
CREATE INDEX idx_purchase_orders_date ON finance.purchase_orders(po_date);

CREATE INDEX idx_inventory_transactions_part ON finance.inventory_transactions(part_id);
CREATE INDEX idx_inventory_transactions_site ON finance.inventory_transactions(site_id);
CREATE INDEX idx_inventory_transactions_date ON finance.inventory_transactions(transaction_date);

CREATE INDEX idx_expense_records_category ON finance.expense_records(expense_category);
CREATE INDEX idx_expense_records_date ON finance.expense_records(expense_date);
CREATE INDEX idx_expense_records_site ON finance.expense_records(site_id);

CREATE INDEX idx_client_billing_client ON finance.client_billing(client_id);
CREATE INDEX idx_client_billing_date ON finance.client_billing(invoice_date);
CREATE INDEX idx_client_billing_status ON finance.client_billing(payment_status);

-- Add update triggers for all HR and Finance tables
CREATE TRIGGER update_attendance_records_updated_at BEFORE UPDATE ON human_resources.attendance_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payroll_updated_at BEFORE UPDATE ON human_resources.payroll
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_canteen_transactions_updated_at BEFORE UPDATE ON human_resources.canteen_transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_training_records_updated_at BEFORE UPDATE ON human_resources.training_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_safety_incidents_updated_at BEFORE UPDATE ON human_resources.safety_incidents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_purchase_requisitions_updated_at BEFORE UPDATE ON finance.purchase_requisitions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_purchase_orders_updated_at BEFORE UPDATE ON finance.purchase_orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inventory_transactions_updated_at BEFORE UPDATE ON finance.inventory_transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_expense_records_updated_at BEFORE UPDATE ON finance.expense_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cost_allocations_updated_at BEFORE UPDATE ON finance.cost_allocations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_client_billing_updated_at BEFORE UPDATE ON finance.client_billing
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add audit triggers for critical financial tables
CREATE TRIGGER audit_payroll AFTER INSERT OR UPDATE OR DELETE ON human_resources.payroll
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_purchase_orders AFTER INSERT OR UPDATE OR DELETE ON finance.purchase_orders
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_expense_records AFTER INSERT OR UPDATE OR DELETE ON finance.expense_records
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_client_billing AFTER INSERT OR UPDATE OR DELETE ON finance.client_billing
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Add table comments
COMMENT ON TABLE human_resources.attendance_records IS 'Employee daily attendance tracking';
COMMENT ON TABLE human_resources.payroll IS 'Monthly payroll processing and salary calculations';
COMMENT ON TABLE human_resources.canteen_transactions IS 'Employee canteen food service transactions';
COMMENT ON TABLE human_resources.training_records IS 'Employee training and certification tracking';
COMMENT ON TABLE human_resources.safety_incidents IS 'HSE incident reporting and investigation';
COMMENT ON TABLE finance.purchase_requisitions IS 'Purchase request workflow management';
COMMENT ON TABLE finance.purchase_orders IS 'Supplier purchase order management';
COMMENT ON TABLE finance.inventory_transactions IS 'Spare parts inventory movement tracking';
COMMENT ON TABLE finance.expense_records IS 'All business expense recording and tracking';
COMMENT ON TABLE finance.cost_allocations IS 'Cost distribution across cost centers';
COMMENT ON TABLE finance.client_billing IS 'Customer billing and invoice management';
