/*
  Warnings:

  - You are about to drop the column `site_id` on the `alerts` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `attendance_records` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `audit_logs` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `department` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `fuel_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `gps_tracking` table. All the data in the column will be lost.
  - You are about to drop the column `location` on the `inventory_items` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `inventory_items` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `leave_requests` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `maintenance_records` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `materials` table. All the data in the column will be lost.
  - The primary key for the `menus` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `menu_id` on the `menus` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `payroll_records` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `procurement_items` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `procurements` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `production_records` table. All the data in the column will be lost.
  - The primary key for the `roles` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `role_id` on the `roles` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `system_config` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `site_id` on the `vehicles` table. All the data in the column will be lost.
  - You are about to drop the `sites` table. If the table is not empty, all the data it contains will be lost.
  - The required column `id` was added to the `menus` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.
  - The required column `id` was added to the `roles` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- CreateEnum
CREATE TYPE "location_type" AS ENUM ('Mining_Site', 'Workshop', 'Processing_Plant', 'Warehouse', 'Office', 'Stockyard', 'Weighbridge', 'Other');

-- CreateEnum
CREATE TYPE "operational_status" AS ENUM ('Active', 'Inactive', 'Under_Development', 'Closed');

-- CreateEnum
CREATE TYPE "employment_status" AS ENUM ('Active', 'On_Leave', 'Resigned', 'Terminated', 'Retired');

-- CreateEnum
CREATE TYPE "fuel_type" AS ENUM ('Diesel', 'Petrol', 'Electric', 'Hybrid');

-- CreateEnum
CREATE TYPE "unit_of_measurement" AS ENUM ('Piece', 'Liter', 'Kg', 'Meter', 'Set', 'Box');

-- CreateEnum
CREATE TYPE "contractor_type" AS ENUM ('Mining', 'Transport', 'Maintenance', 'Supply', 'Other');

-- CreateEnum
CREATE TYPE "payment_mode" AS ENUM ('Cash', 'Credit', 'Online', 'Fuel_Card');

-- CreateEnum
CREATE TYPE "priority" AS ENUM ('Low', 'Medium', 'High', 'Critical');

-- CreateEnum
CREATE TYPE "work_order_status" AS ENUM ('Planned', 'In_Progress', 'Paused', 'Completed', 'Cancelled');

-- CreateEnum
CREATE TYPE "approval_status" AS ENUM ('Pending', 'Approved', 'Rejected');

-- CreateEnum
CREATE TYPE "ref_type" AS ENUM ('Production', 'WO', 'Manual');

-- CreateEnum
CREATE TYPE "mode" AS ENUM ('Cash', 'NEFT', 'RTGS', 'UPI', 'Cheque', 'Other');

-- DropForeignKey
ALTER TABLE "public"."alerts" DROP CONSTRAINT "alerts_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."attendance_records" DROP CONSTRAINT "attendance_records_employee_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."attendance_records" DROP CONSTRAINT "attendance_records_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."audit_logs" DROP CONSTRAINT "audit_logs_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."customers" DROP CONSTRAINT "customers_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."employees" DROP CONSTRAINT "employees_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."fuel_transactions" DROP CONSTRAINT "fuel_transactions_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."fuel_transactions" DROP CONSTRAINT "fuel_transactions_vehicle_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."gps_tracking" DROP CONSTRAINT "gps_tracking_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."gps_tracking" DROP CONSTRAINT "gps_tracking_vehicle_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."inventory_items" DROP CONSTRAINT "inventory_items_material_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."inventory_items" DROP CONSTRAINT "inventory_items_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."invoices" DROP CONSTRAINT "invoices_customer_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."invoices" DROP CONSTRAINT "invoices_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."leave_requests" DROP CONSTRAINT "leave_requests_employee_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."leave_requests" DROP CONSTRAINT "leave_requests_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."maintenance_records" DROP CONSTRAINT "maintenance_records_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."maintenance_records" DROP CONSTRAINT "maintenance_records_vehicle_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."materials" DROP CONSTRAINT "materials_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."menus" DROP CONSTRAINT "menus_role_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."payroll_records" DROP CONSTRAINT "payroll_records_employee_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."payroll_records" DROP CONSTRAINT "payroll_records_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."procurement_items" DROP CONSTRAINT "procurement_items_material_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."procurement_items" DROP CONSTRAINT "procurement_items_procurement_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."procurement_items" DROP CONSTRAINT "procurement_items_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."procurements" DROP CONSTRAINT "procurements_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."procurements" DROP CONSTRAINT "procurements_supplier_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."production_records" DROP CONSTRAINT "production_records_material_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."production_records" DROP CONSTRAINT "production_records_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."sites" DROP CONSTRAINT "sites_created_by_fkey";

-- DropForeignKey
ALTER TABLE "public"."sites" DROP CONSTRAINT "sites_updated_by_fkey";

-- DropForeignKey
ALTER TABLE "public"."suppliers" DROP CONSTRAINT "suppliers_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."system_config" DROP CONSTRAINT "system_config_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."users" DROP CONSTRAINT "users_role_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."users" DROP CONSTRAINT "users_site_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."vehicles" DROP CONSTRAINT "vehicles_site_id_fkey";

-- DropIndex
DROP INDEX "public"."roles_name_key";

-- DropIndex
DROP INDEX "public"."system_config_key_key";

-- AlterTable
ALTER TABLE "alerts" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "title" DROP NOT NULL,
ALTER COLUMN "message" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "triggered_at" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "severity" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL;

-- AlterTable
ALTER TABLE "attendance_records" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "date" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "employee_id" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL;

-- AlterTable
ALTER TABLE "audit_logs" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "action" DROP NOT NULL,
ALTER COLUMN "timestamp" DROP NOT NULL,
ALTER COLUMN "record_id" DROP NOT NULL,
ALTER COLUMN "table_name" DROP NOT NULL;

-- AlterTable
ALTER TABLE "customers" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "code" DROP NOT NULL,
ALTER COLUMN "name" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "is_active" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL;

-- AlterTable
ALTER TABLE "employees" DROP COLUMN "department",
DROP COLUMN "site_id",
ADD COLUMN     "basic_salary" DECIMAL(12,2),
ADD COLUMN     "blood_group" TEXT,
ADD COLUMN     "department_id" TEXT,
ADD COLUMN     "department_name" TEXT,
ADD COLUMN     "designation" TEXT,
ADD COLUMN     "emergency_contact_name" TEXT,
ADD COLUMN     "emergency_contact_phone" TEXT,
ADD COLUMN     "employment_status" "employment_status" DEFAULT 'Active',
ADD COLUMN     "full_name" TEXT,
ADD COLUMN     "location_id" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "photo_url" TEXT,
ADD COLUMN     "primary_location_id" TEXT,
ADD COLUMN     "reporting_manager_id" TEXT,
ALTER COLUMN "position" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "employee_code" DROP NOT NULL,
ALTER COLUMN "first_name" DROP NOT NULL,
ALTER COLUMN "last_name" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL;

-- AlterTable
ALTER TABLE "fuel_transactions" DROP COLUMN "site_id",
ADD COLUMN     "fuel_type" "fuel_type",
ADD COLUMN     "invoice_number" TEXT,
ADD COLUMN     "issued_by" TEXT,
ADD COLUMN     "location_id" TEXT,
ADD COLUMN     "payment_mode" "payment_mode",
ADD COLUMN     "supplier_name" TEXT,
ADD COLUMN     "transaction_time" TIMESTAMP(3),
ALTER COLUMN "date" DROP NOT NULL,
ALTER COLUMN "quantity" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "price_per_unit" DROP NOT NULL,
ALTER COLUMN "total_cost" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "vehicle_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "gps_tracking" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "timestamp" DROP NOT NULL,
ALTER COLUMN "latitude" DROP NOT NULL,
ALTER COLUMN "longitude" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "vehicle_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "inventory_items" DROP COLUMN "location",
DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "quantity" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "last_updated" DROP NOT NULL,
ALTER COLUMN "material_id" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL;

-- AlterTable
ALTER TABLE "invoices" DROP COLUMN "site_id",
ADD COLUMN     "contract_id" TEXT,
ADD COLUMN     "currency" TEXT DEFAULT 'INR',
ADD COLUMN     "location_id" TEXT,
ADD COLUMN     "subtotal_amount" DECIMAL(15,2) DEFAULT 0,
ADD COLUMN     "tax_amount" DECIMAL(15,2) DEFAULT 0,
ADD COLUMN     "total_amount" DECIMAL(15,2) DEFAULT 0,
ALTER COLUMN "amount" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "customer_id" DROP NOT NULL,
ALTER COLUMN "due_date" DROP NOT NULL,
ALTER COLUMN "invoice_date" DROP NOT NULL,
ALTER COLUMN "invoice_no" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL;

-- AlterTable
ALTER TABLE "leave_requests" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "days" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "employee_id" DROP NOT NULL,
ALTER COLUMN "end_date" DROP NOT NULL,
ALTER COLUMN "start_date" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "type" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL;

-- AlterTable
ALTER TABLE "maintenance_records" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "description" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "vehicle_id" DROP NOT NULL,
ALTER COLUMN "work_order_no" DROP NOT NULL,
ALTER COLUMN "type" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL;

-- AlterTable
ALTER TABLE "materials" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "code" DROP NOT NULL,
ALTER COLUMN "name" DROP NOT NULL,
ALTER COLUMN "unit" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "is_active" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL;

-- AlterTable
ALTER TABLE "menus" DROP CONSTRAINT "menus_pkey",
DROP COLUMN "menu_id",
ADD COLUMN     "id" TEXT NOT NULL,
ALTER COLUMN "menus" DROP NOT NULL,
ALTER COLUMN "is_active" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "role_id" DROP NOT NULL,
ADD CONSTRAINT "menus_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "payroll_records" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "basic_salary" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "employee_id" DROP NOT NULL,
ALTER COLUMN "net_salary" DROP NOT NULL,
ALTER COLUMN "pay_period" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL;

-- AlterTable
ALTER TABLE "procurement_items" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "quantity" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "material_id" DROP NOT NULL,
ALTER COLUMN "procurement_id" DROP NOT NULL,
ALTER COLUMN "total_price" DROP NOT NULL,
ALTER COLUMN "unit_price" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL;

-- AlterTable
ALTER TABLE "procurements" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "order_date" DROP NOT NULL,
ALTER COLUMN "order_no" DROP NOT NULL,
ALTER COLUMN "supplier_id" DROP NOT NULL,
ALTER COLUMN "total_amount" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL;

-- AlterTable
ALTER TABLE "production_records" DROP COLUMN "site_id",
ADD COLUMN     "client_id" TEXT,
ADD COLUMN     "destination_location_text" TEXT,
ADD COLUMN     "distance_km" DECIMAL(10,2),
ADD COLUMN     "end_time" TIMESTAMP(3),
ADD COLUMN     "fuel_consumed_liters" DECIMAL(10,2),
ADD COLUMN     "location_id" TEXT,
ADD COLUMN     "material_type" TEXT,
ADD COLUMN     "rate_per_unit" DECIMAL(12,2),
ADD COLUMN     "remarks" TEXT,
ADD COLUMN     "source_location_text" TEXT,
ADD COLUMN     "start_time" TIMESTAMP(3),
ADD COLUMN     "total_amount" DECIMAL(15,2),
ADD COLUMN     "verification_date" TIMESTAMP(3),
ADD COLUMN     "verified_by" TEXT,
ADD COLUMN     "working_hours" DECIMAL(5,2),
ALTER COLUMN "quantity" DROP NOT NULL,
ALTER COLUMN "unit" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "material_id" DROP NOT NULL,
ALTER COLUMN "record_date" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "shift" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL;

-- AlterTable
ALTER TABLE "roles" DROP CONSTRAINT "roles_pkey",
DROP COLUMN "role_id",
ADD COLUMN     "id" TEXT NOT NULL,
ADD COLUMN     "permissions" JSONB,
ALTER COLUMN "name" DROP NOT NULL,
ALTER COLUMN "is_active" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ADD CONSTRAINT "roles_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "suppliers" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "code" DROP NOT NULL,
ALTER COLUMN "name" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "is_active" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL;

-- AlterTable
ALTER TABLE "system_config" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "key" DROP NOT NULL,
ALTER COLUMN "value" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "data_type" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "site_id",
ADD COLUMN     "location_id" TEXT,
ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "username" DROP NOT NULL,
ALTER COLUMN "password" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "is_active" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL;

-- AlterTable
ALTER TABLE "vehicles" DROP COLUMN "site_id",
ADD COLUMN     "assigned_location_id" TEXT,
ADD COLUMN     "assigned_operator_id" TEXT,
ADD COLUMN     "capacity_tonnage" DECIMAL(10,2),
ADD COLUMN     "chassis_number" TEXT,
ADD COLUMN     "engine_number" TEXT,
ADD COLUMN     "fitness_certificate_expiry" TIMESTAMP(3),
ADD COLUMN     "fuel_type" "fuel_type",
ADD COLUMN     "insurance_expiry" TIMESTAMP(3),
ADD COLUMN     "last_service_date" TIMESTAMP(3),
ADD COLUMN     "location_id" TEXT,
ADD COLUMN     "next_service_due" TIMESTAMP(3),
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "odometer_reading" DECIMAL(10,2),
ADD COLUMN     "operational_status" "operational_status" DEFAULT 'Active',
ADD COLUMN     "purchase_cost" DECIMAL(15,2),
ADD COLUMN     "registration_number" TEXT,
ADD COLUMN     "vehicle_number" TEXT,
ADD COLUMN     "year_of_manufacture" INTEGER,
ALTER COLUMN "name" DROP NOT NULL,
ALTER COLUMN "created_at" DROP NOT NULL,
ALTER COLUMN "updated_at" DROP NOT NULL,
ALTER COLUMN "vehicle_code" DROP NOT NULL,
ALTER COLUMN "type" DROP NOT NULL,
ALTER COLUMN "status" DROP NOT NULL;

-- DropTable
DROP TABLE "public"."sites";

-- CreateTable
CREATE TABLE "departments" (
    "id" TEXT NOT NULL,
    "department_code" TEXT,
    "department_name" TEXT,
    "head_employee_id" TEXT,
    "description" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "locations" (
    "id" TEXT NOT NULL,
    "location_code" TEXT,
    "name" TEXT,
    "coordinates" TEXT,
    "description" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "location_type" "location_type",
    "address" TEXT,
    "latitude" DECIMAL(10,8),
    "longitude" DECIMAL(11,8),
    "area_hectares" DECIMAL(10,2),
    "operational_status" "operational_status" DEFAULT 'Active',
    "start_date" TIMESTAMP(3),
    "contact_person" TEXT,
    "contact_phone" TEXT,
    "notes" TEXT,
    "location_id" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "created_by" TEXT,
    "updated_by" TEXT,

    CONSTRAINT "locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contractors" (
    "id" TEXT NOT NULL,
    "contractor_code" TEXT,
    "contractor_name" TEXT,
    "company_name" TEXT,
    "contact_person" TEXT,
    "contact_phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "pincode" TEXT,
    "gst_number" TEXT,
    "pan_number" TEXT,
    "contractor_type" "contractor_type",
    "primary_location_id" TEXT,
    "contract_start_date" TIMESTAMP(3),
    "contract_end_date" TIMESTAMP(3),
    "payment_terms" TEXT,
    "notes" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "contractors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clients" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "contact_info" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "created_by" TEXT,
    "updated_by" TEXT,
    "location_id" TEXT,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "spare_parts" (
    "id" TEXT NOT NULL,
    "part_code" TEXT,
    "part_name" TEXT,
    "part_category" TEXT,
    "description" TEXT,
    "unit_of_measurement" "unit_of_measurement",
    "reorder_level" INTEGER,
    "reorder_quantity" INTEGER,
    "unit_price" DECIMAL(12,2),
    "hsn_code" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "spare_parts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cost_centers" (
    "id" TEXT NOT NULL,
    "cost_center_code" TEXT,
    "cost_center_name" TEXT,
    "department_id" TEXT,
    "description" TEXT,
    "budget_amount" DECIMAL(15,2),
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "cost_centers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contracts" (
    "id" TEXT NOT NULL,
    "contract_code" TEXT,
    "client_id" TEXT,
    "contractor_id" TEXT,
    "location_id" TEXT,
    "mining_location_id" TEXT,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "payment_terms" TEXT,
    "min_qty_committed" DECIMAL(15,2),
    "currency" TEXT DEFAULT 'INR',
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "contracts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contract_rate_cards" (
    "id" TEXT NOT NULL,
    "contract_id" TEXT,
    "item_code" TEXT,
    "description" TEXT,
    "uom" TEXT,
    "rate" DECIMAL(15,2),
    "slab_min" DECIMAL(15,2),
    "slab_max" DECIMAL(15,2),
    "penalty_per_unit" DECIMAL(15,2),
    "incentive_per_unit" DECIMAL(15,2),
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "contract_rate_cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "work_orders" (
    "id" TEXT NOT NULL,
    "wo_number" TEXT,
    "contract_id" TEXT,
    "mining_location_id" TEXT,
    "task_type" TEXT,
    "planned_qty" DECIMAL(15,2),
    "uom" TEXT,
    "schedule_start" TIMESTAMP(3),
    "schedule_end" TIMESTAMP(3),
    "status" "work_order_status" DEFAULT 'Planned',
    "remarks" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "work_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sla_events" (
    "id" TEXT NOT NULL,
    "contract_id" TEXT,
    "wo_id" TEXT,
    "breach_type" TEXT,
    "window_start" TIMESTAMP(3),
    "window_end" TIMESTAMP(3),
    "computed_penalty" DECIMAL(15,2),
    "approved_by" TEXT,
    "approval_status" "approval_status" DEFAULT 'Pending',
    "remarks" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "sla_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mineral_permits" (
    "id" TEXT NOT NULL,
    "permit_no" TEXT,
    "client_id" TEXT,
    "mining_location_id" TEXT,
    "mineral" TEXT,
    "qty_allowed" DECIMAL(15,2),
    "qty_used" DECIMAL(15,2) DEFAULT 0,
    "valid_from" TIMESTAMP(3),
    "valid_to" TIMESTAMP(3),
    "attachment_url" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "mineral_permits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "weighbridge_tickets" (
    "id" TEXT NOT NULL,
    "ticket_no" TEXT,
    "ticket_time" TIMESTAMP(3),
    "mining_location_id" TEXT,
    "vehicle_id" TEXT,
    "material_type" TEXT,
    "gross_weight_t" DECIMAL(12,3),
    "tare_weight_t" DECIMAL(12,3),
    "net_weight_t" DECIMAL(12,3),
    "rom_grade" TEXT,
    "permit_id" TEXT,
    "ticket_image_url" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "weighbridge_tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dispatches" (
    "id" TEXT NOT NULL,
    "dispatch_no" TEXT,
    "ticket_id" TEXT,
    "client_id" TEXT,
    "destination" TEXT,
    "eway_bill_no" TEXT,
    "royalty_slip_no" TEXT,
    "remarks" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "dispatches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "timesheets" (
    "id" TEXT NOT NULL,
    "work_date" TIMESTAMP(3),
    "employee_id" TEXT,
    "wo_id" TEXT,
    "vehicle_id" TEXT,
    "hours_worked" DECIMAL(5,2),
    "overtime_hours" DECIMAL(5,2) DEFAULT 0,
    "remarks" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "timesheets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_work_orders" (
    "id" TEXT NOT NULL,
    "mwo_number" TEXT,
    "vehicle_id" TEXT,
    "issue_reported" TEXT,
    "priority" "priority" DEFAULT 'Medium',
    "status" TEXT,
    "opened_by" TEXT,
    "closed_by" TEXT,
    "opened_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "closed_at" TIMESTAMP(3),
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "maintenance_work_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "spare_part_stocks" (
    "id" TEXT NOT NULL,
    "part_id" TEXT,
    "location_id" TEXT,
    "qty_on_hand" DECIMAL(12,2) DEFAULT 0,
    "min_qty" DECIMAL(12,2) DEFAULT 0,
    "max_qty" DECIMAL(12,2),
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "spare_part_stocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "spare_part_movements" (
    "id" TEXT NOT NULL,
    "movement_time" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "part_id" TEXT,
    "from_location_id" TEXT,
    "to_location_id" TEXT,
    "qty" DECIMAL(12,2),
    "ref_mwo_id" TEXT,
    "remarks" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "spare_part_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permits_to_work" (
    "id" TEXT NOT NULL,
    "ptw_number" TEXT,
    "mining_location_id" TEXT,
    "job_description" TEXT,
    "risk_class" TEXT,
    "issued_by" TEXT,
    "approved_by" TEXT,
    "valid_from" TIMESTAMP(3),
    "valid_to" TIMESTAMP(3),
    "closed_at" TIMESTAMP(3),
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "permits_to_work_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_lines" (
    "id" TEXT NOT NULL,
    "invoice_id" TEXT,
    "ref_type" "ref_type" DEFAULT 'Production',
    "ref_id" TEXT,
    "item_code" TEXT,
    "description" TEXT,
    "uom" TEXT,
    "qty" DECIMAL(15,2),
    "rate" DECIMAL(15,2),
    "line_amount" DECIMAL(15,2),
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "invoice_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" TEXT NOT NULL,
    "receipt_no" TEXT,
    "receipt_date" TIMESTAMP(3),
    "client_id" TEXT,
    "invoice_id" TEXT,
    "amount" DECIMAL(15,2),
    "mode" "mode",
    "reference_no" TEXT,
    "notes" TEXT,
    "location_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "departments_department_code_key" ON "departments"("department_code");

-- CreateIndex
CREATE UNIQUE INDEX "locations_location_code_key" ON "locations"("location_code");

-- CreateIndex
CREATE UNIQUE INDEX "contractors_contractor_code_key" ON "contractors"("contractor_code");

-- CreateIndex
CREATE UNIQUE INDEX "spare_parts_part_code_key" ON "spare_parts"("part_code");

-- CreateIndex
CREATE UNIQUE INDEX "cost_centers_cost_center_code_key" ON "cost_centers"("cost_center_code");

-- CreateIndex
CREATE UNIQUE INDEX "contracts_contract_code_key" ON "contracts"("contract_code");

-- CreateIndex
CREATE UNIQUE INDEX "work_orders_wo_number_key" ON "work_orders"("wo_number");

-- CreateIndex
CREATE UNIQUE INDEX "mineral_permits_permit_no_key" ON "mineral_permits"("permit_no");

-- CreateIndex
CREATE UNIQUE INDEX "weighbridge_tickets_ticket_no_key" ON "weighbridge_tickets"("ticket_no");

-- CreateIndex
CREATE UNIQUE INDEX "maintenance_work_orders_mwo_number_key" ON "maintenance_work_orders"("mwo_number");

-- CreateIndex
CREATE UNIQUE INDEX "spare_part_stocks_part_id_location_id_key" ON "spare_part_stocks"("part_id", "location_id");

-- CreateIndex
CREATE UNIQUE INDEX "permits_to_work_ptw_number_key" ON "permits_to_work"("ptw_number");

-- CreateIndex
CREATE UNIQUE INDEX "payments_receipt_no_key" ON "payments"("receipt_no");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menus" ADD CONSTRAINT "menus_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_reporting_manager_id_fkey" FOREIGN KEY ("reporting_manager_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_primary_location_id_fkey" FOREIGN KEY ("primary_location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_head_employee_id_fkey" FOREIGN KEY ("head_employee_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "locations" ADD CONSTRAINT "locations_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "locations" ADD CONSTRAINT "locations_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "locations" ADD CONSTRAINT "locations_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_assigned_location_id_fkey" FOREIGN KEY ("assigned_location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_assigned_operator_id_fkey" FOREIGN KEY ("assigned_operator_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materials" ADD CONSTRAINT "materials_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "suppliers" ADD CONSTRAINT "suppliers_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contractors" ADD CONSTRAINT "contractors_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contractors" ADD CONSTRAINT "contractors_primary_location_id_fkey" FOREIGN KEY ("primary_location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contractors" ADD CONSTRAINT "contractors_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contractors" ADD CONSTRAINT "contractors_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_parts" ADD CONSTRAINT "spare_parts_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_parts" ADD CONSTRAINT "spare_parts_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_parts" ADD CONSTRAINT "spare_parts_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cost_centers" ADD CONSTRAINT "cost_centers_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cost_centers" ADD CONSTRAINT "cost_centers_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cost_centers" ADD CONSTRAINT "cost_centers_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cost_centers" ADD CONSTRAINT "cost_centers_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_records" ADD CONSTRAINT "production_records_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_records" ADD CONSTRAINT "production_records_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_records" ADD CONSTRAINT "production_records_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_records" ADD CONSTRAINT "production_records_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_records" ADD CONSTRAINT "maintenance_records_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_records" ADD CONSTRAINT "maintenance_records_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fuel_transactions" ADD CONSTRAINT "fuel_transactions_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fuel_transactions" ADD CONSTRAINT "fuel_transactions_issued_by_fkey" FOREIGN KEY ("issued_by") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fuel_transactions" ADD CONSTRAINT "fuel_transactions_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gps_tracking" ADD CONSTRAINT "gps_tracking_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gps_tracking" ADD CONSTRAINT "gps_tracking_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_items" ADD CONSTRAINT "inventory_items_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_items" ADD CONSTRAINT "inventory_items_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_records" ADD CONSTRAINT "attendance_records_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leave_requests" ADD CONSTRAINT "leave_requests_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_records" ADD CONSTRAINT "payroll_records_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payroll_records" ADD CONSTRAINT "payroll_records_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "procurements" ADD CONSTRAINT "procurements_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "procurements" ADD CONSTRAINT "procurements_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "procurement_items" ADD CONSTRAINT "procurement_items_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "procurement_items" ADD CONSTRAINT "procurement_items_procurement_id_fkey" FOREIGN KEY ("procurement_id") REFERENCES "procurements"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "procurement_items" ADD CONSTRAINT "procurement_items_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "contracts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "system_config" ADD CONSTRAINT "system_config_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_contractor_id_fkey" FOREIGN KEY ("contractor_id") REFERENCES "contractors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_mining_location_id_fkey" FOREIGN KEY ("mining_location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contract_rate_cards" ADD CONSTRAINT "contract_rate_cards_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contract_rate_cards" ADD CONSTRAINT "contract_rate_cards_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "contracts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contract_rate_cards" ADD CONSTRAINT "contract_rate_cards_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contract_rate_cards" ADD CONSTRAINT "contract_rate_cards_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "contracts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_mining_location_id_fkey" FOREIGN KEY ("mining_location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sla_events" ADD CONSTRAINT "sla_events_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sla_events" ADD CONSTRAINT "sla_events_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "contracts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sla_events" ADD CONSTRAINT "sla_events_wo_id_fkey" FOREIGN KEY ("wo_id") REFERENCES "work_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sla_events" ADD CONSTRAINT "sla_events_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sla_events" ADD CONSTRAINT "sla_events_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sla_events" ADD CONSTRAINT "sla_events_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mineral_permits" ADD CONSTRAINT "mineral_permits_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mineral_permits" ADD CONSTRAINT "mineral_permits_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mineral_permits" ADD CONSTRAINT "mineral_permits_mining_location_id_fkey" FOREIGN KEY ("mining_location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mineral_permits" ADD CONSTRAINT "mineral_permits_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mineral_permits" ADD CONSTRAINT "mineral_permits_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weighbridge_tickets" ADD CONSTRAINT "weighbridge_tickets_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weighbridge_tickets" ADD CONSTRAINT "weighbridge_tickets_mining_location_id_fkey" FOREIGN KEY ("mining_location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weighbridge_tickets" ADD CONSTRAINT "weighbridge_tickets_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weighbridge_tickets" ADD CONSTRAINT "weighbridge_tickets_permit_id_fkey" FOREIGN KEY ("permit_id") REFERENCES "mineral_permits"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weighbridge_tickets" ADD CONSTRAINT "weighbridge_tickets_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "weighbridge_tickets" ADD CONSTRAINT "weighbridge_tickets_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatches" ADD CONSTRAINT "dispatches_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatches" ADD CONSTRAINT "dispatches_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "weighbridge_tickets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatches" ADD CONSTRAINT "dispatches_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatches" ADD CONSTRAINT "dispatches_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispatches" ADD CONSTRAINT "dispatches_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheets" ADD CONSTRAINT "timesheets_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheets" ADD CONSTRAINT "timesheets_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheets" ADD CONSTRAINT "timesheets_wo_id_fkey" FOREIGN KEY ("wo_id") REFERENCES "work_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheets" ADD CONSTRAINT "timesheets_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheets" ADD CONSTRAINT "timesheets_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "timesheets" ADD CONSTRAINT "timesheets_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_work_orders" ADD CONSTRAINT "maintenance_work_orders_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_work_orders" ADD CONSTRAINT "maintenance_work_orders_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_work_orders" ADD CONSTRAINT "maintenance_work_orders_opened_by_fkey" FOREIGN KEY ("opened_by") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_work_orders" ADD CONSTRAINT "maintenance_work_orders_closed_by_fkey" FOREIGN KEY ("closed_by") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_work_orders" ADD CONSTRAINT "maintenance_work_orders_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_work_orders" ADD CONSTRAINT "maintenance_work_orders_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_stocks" ADD CONSTRAINT "spare_part_stocks_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_stocks" ADD CONSTRAINT "spare_part_stocks_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_stocks" ADD CONSTRAINT "spare_part_stocks_part_id_fkey" FOREIGN KEY ("part_id") REFERENCES "spare_parts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_stocks" ADD CONSTRAINT "spare_part_stocks_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_movements" ADD CONSTRAINT "spare_part_movements_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_movements" ADD CONSTRAINT "spare_part_movements_part_id_fkey" FOREIGN KEY ("part_id") REFERENCES "spare_parts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_movements" ADD CONSTRAINT "spare_part_movements_from_location_id_fkey" FOREIGN KEY ("from_location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_movements" ADD CONSTRAINT "spare_part_movements_to_location_id_fkey" FOREIGN KEY ("to_location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_movements" ADD CONSTRAINT "spare_part_movements_ref_mwo_id_fkey" FOREIGN KEY ("ref_mwo_id") REFERENCES "maintenance_work_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_movements" ADD CONSTRAINT "spare_part_movements_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_movements" ADD CONSTRAINT "spare_part_movements_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permits_to_work" ADD CONSTRAINT "permits_to_work_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permits_to_work" ADD CONSTRAINT "permits_to_work_mining_location_id_fkey" FOREIGN KEY ("mining_location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permits_to_work" ADD CONSTRAINT "permits_to_work_issued_by_fkey" FOREIGN KEY ("issued_by") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permits_to_work" ADD CONSTRAINT "permits_to_work_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permits_to_work" ADD CONSTRAINT "permits_to_work_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permits_to_work" ADD CONSTRAINT "permits_to_work_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
