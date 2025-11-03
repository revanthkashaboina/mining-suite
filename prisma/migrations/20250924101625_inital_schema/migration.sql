/*
  Warnings:

  - You are about to drop the column `createdAt` on the `alerts` table. All the data in the column will be lost.
  - You are about to drop the column `entityId` on the `alerts` table. All the data in the column will be lost.
  - You are about to drop the column `entityType` on the `alerts` table. All the data in the column will be lost.
  - You are about to drop the column `resolvedAt` on the `alerts` table. All the data in the column will be lost.
  - You are about to drop the column `triggeredAt` on the `alerts` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `alerts` table. All the data in the column will be lost.
  - The `severity` column on the `alerts` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `status` column on the `alerts` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `checkIn` on the `attendance_records` table. All the data in the column will be lost.
  - You are about to drop the column `checkOut` on the `attendance_records` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `attendance_records` table. All the data in the column will be lost.
  - You are about to drop the column `employeeId` on the `attendance_records` table. All the data in the column will be lost.
  - You are about to drop the column `hoursWorked` on the `attendance_records` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `attendance_records` table. All the data in the column will be lost.
  - The `status` column on the `attendance_records` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `newValues` on the `audit_logs` table. All the data in the column will be lost.
  - You are about to drop the column `oldValues` on the `audit_logs` table. All the data in the column will be lost.
  - You are about to drop the column `recordId` on the `audit_logs` table. All the data in the column will be lost.
  - You are about to drop the column `tableName` on the `audit_logs` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `audit_logs` table. All the data in the column will be lost.
  - You are about to drop the column `contactName` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `dateOfBirth` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `employeeCode` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `firstName` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `hireDate` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `lastName` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `siteId` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `employees` table. All the data in the column will be lost.
  - The `status` column on the `employees` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `createdAt` on the `fuel_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `driverId` on the `fuel_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `pricePerUnit` on the `fuel_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `siteId` on the `fuel_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `totalCost` on the `fuel_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `fuel_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `vehicleId` on the `fuel_transactions` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `gps_tracking` table. All the data in the column will be lost.
  - You are about to drop the column `siteId` on the `gps_tracking` table. All the data in the column will be lost.
  - You are about to drop the column `vehicleId` on the `gps_tracking` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `inventory_items` table. All the data in the column will be lost.
  - You are about to drop the column `lastUpdated` on the `inventory_items` table. All the data in the column will be lost.
  - You are about to drop the column `materialId` on the `inventory_items` table. All the data in the column will be lost.
  - You are about to drop the column `maxThreshold` on the `inventory_items` table. All the data in the column will be lost.
  - You are about to drop the column `minThreshold` on the `inventory_items` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `inventory_items` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `customerId` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `dueDate` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `invoiceDate` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `invoiceNo` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `paidAmount` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `invoices` table. All the data in the column will be lost.
  - The `status` column on the `invoices` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `approvedAt` on the `leave_requests` table. All the data in the column will be lost.
  - You are about to drop the column `approvedBy` on the `leave_requests` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `leave_requests` table. All the data in the column will be lost.
  - You are about to drop the column `employeeId` on the `leave_requests` table. All the data in the column will be lost.
  - You are about to drop the column `endDate` on the `leave_requests` table. All the data in the column will be lost.
  - You are about to drop the column `startDate` on the `leave_requests` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `leave_requests` table. All the data in the column will be lost.
  - The `status` column on the `leave_requests` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `completionDate` on the `maintenance_records` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `maintenance_records` table. All the data in the column will be lost.
  - You are about to drop the column `scheduledDate` on the `maintenance_records` table. All the data in the column will be lost.
  - You are about to drop the column `siteId` on the `maintenance_records` table. All the data in the column will be lost.
  - You are about to drop the column `startDate` on the `maintenance_records` table. All the data in the column will be lost.
  - You are about to drop the column `technicianId` on the `maintenance_records` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `maintenance_records` table. All the data in the column will be lost.
  - You are about to drop the column `vehicleId` on the `maintenance_records` table. All the data in the column will be lost.
  - You are about to drop the column `workOrderNo` on the `maintenance_records` table. All the data in the column will be lost.
  - The `status` column on the `maintenance_records` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `createdAt` on the `materials` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `materials` table. All the data in the column will be lost.
  - You are about to drop the column `unitPrice` on the `materials` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `materials` table. All the data in the column will be lost.
  - You are about to drop the column `basicSalary` on the `payroll_records` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `payroll_records` table. All the data in the column will be lost.
  - You are about to drop the column `employeeId` on the `payroll_records` table. All the data in the column will be lost.
  - You are about to drop the column `netSalary` on the `payroll_records` table. All the data in the column will be lost.
  - You are about to drop the column `payPeriod` on the `payroll_records` table. All the data in the column will be lost.
  - You are about to drop the column `processedAt` on the `payroll_records` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `payroll_records` table. All the data in the column will be lost.
  - The `status` column on the `payroll_records` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `createdAt` on the `procurement_items` table. All the data in the column will be lost.
  - You are about to drop the column `materialId` on the `procurement_items` table. All the data in the column will be lost.
  - You are about to drop the column `procurementId` on the `procurement_items` table. All the data in the column will be lost.
  - You are about to drop the column `receivedQty` on the `procurement_items` table. All the data in the column will be lost.
  - You are about to drop the column `totalPrice` on the `procurement_items` table. All the data in the column will be lost.
  - You are about to drop the column `unitPrice` on the `procurement_items` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `procurement_items` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `procurements` table. All the data in the column will be lost.
  - You are about to drop the column `expectedDate` on the `procurements` table. All the data in the column will be lost.
  - You are about to drop the column `orderDate` on the `procurements` table. All the data in the column will be lost.
  - You are about to drop the column `orderNo` on the `procurements` table. All the data in the column will be lost.
  - You are about to drop the column `receivedDate` on the `procurements` table. All the data in the column will be lost.
  - You are about to drop the column `supplierId` on the `procurements` table. All the data in the column will be lost.
  - You are about to drop the column `totalAmount` on the `procurements` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `procurements` table. All the data in the column will be lost.
  - The `status` column on the `procurements` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `createdAt` on the `production_records` table. All the data in the column will be lost.
  - You are about to drop the column `materialId` on the `production_records` table. All the data in the column will be lost.
  - You are about to drop the column `operatorId` on the `production_records` table. All the data in the column will be lost.
  - You are about to drop the column `recordDate` on the `production_records` table. All the data in the column will be lost.
  - You are about to drop the column `siteId` on the `production_records` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `production_records` table. All the data in the column will be lost.
  - You are about to drop the column `vehicleId` on the `production_records` table. All the data in the column will be lost.
  - The `status` column on the `production_records` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `createdAt` on the `sites` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `sites` table. All the data in the column will be lost.
  - You are about to drop the column `location` on the `sites` table. All the data in the column will be lost.
  - You are about to drop the column `siteCode` on the `sites` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `sites` table. All the data in the column will be lost.
  - You are about to drop the column `contactName` on the `suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `system_config` table. All the data in the column will be lost.
  - You are about to drop the column `dataType` on the `system_config` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `system_config` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `lastLogin` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `users` table. All the data in the column will be lost.
  - The `role` column on the `users` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `createdAt` on the `vehicles` table. All the data in the column will be lost.
  - You are about to drop the column `fuelCapacity` on the `vehicles` table. All the data in the column will be lost.
  - You are about to drop the column `purchaseDate` on the `vehicles` table. All the data in the column will be lost.
  - You are about to drop the column `purchasePrice` on the `vehicles` table. All the data in the column will be lost.
  - You are about to drop the column `registrationNo` on the `vehicles` table. All the data in the column will be lost.
  - You are about to drop the column `serialNumber` on the `vehicles` table. All the data in the column will be lost.
  - You are about to drop the column `siteId` on the `vehicles` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `vehicles` table. All the data in the column will be lost.
  - You are about to drop the column `vehicleCode` on the `vehicles` table. All the data in the column will be lost.
  - The `status` column on the `vehicles` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[employee_id,date]` on the table `attendance_records` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[employee_code]` on the table `employees` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[user_id]` on the table `employees` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[invoice_no]` on the table `invoices` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[work_order_no]` on the table `maintenance_records` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[order_no]` on the table `procurements` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[site_code]` on the table `sites` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[vehicle_code]` on the table `vehicles` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updated_at` to the `alerts` table without a default value. This is not possible if the table is not empty.
  - Added the required column `employee_id` to the `attendance_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `attendance_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `record_id` to the `audit_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `table_name` to the `audit_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `customers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `employee_code` to the `employees` table without a default value. This is not possible if the table is not empty.
  - Added the required column `first_name` to the `employees` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hire_date` to the `employees` table without a default value. This is not possible if the table is not empty.
  - Added the required column `last_name` to the `employees` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `employees` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price_per_unit` to the `fuel_transactions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_cost` to the `fuel_transactions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `fuel_transactions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `vehicle_id` to the `fuel_transactions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `vehicle_id` to the `gps_tracking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `material_id` to the `inventory_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `inventory_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `customer_id` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `due_date` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `invoice_date` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `invoice_no` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `employee_id` to the `leave_requests` table without a default value. This is not possible if the table is not empty.
  - Added the required column `end_date` to the `leave_requests` table without a default value. This is not possible if the table is not empty.
  - Added the required column `start_date` to the `leave_requests` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `leave_requests` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `type` on the `leave_requests` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `updated_at` to the `maintenance_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `vehicle_id` to the `maintenance_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `work_order_no` to the `maintenance_records` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `type` on the `maintenance_records` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `updated_at` to the `materials` table without a default value. This is not possible if the table is not empty.
  - Added the required column `basic_salary` to the `payroll_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `employee_id` to the `payroll_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `net_salary` to the `payroll_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pay_period` to the `payroll_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `payroll_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `material_id` to the `procurement_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `procurement_id` to the `procurement_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_price` to the `procurement_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unit_price` to the `procurement_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `procurement_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `order_date` to the `procurements` table without a default value. This is not possible if the table is not empty.
  - Added the required column `order_no` to the `procurements` table without a default value. This is not possible if the table is not empty.
  - Added the required column `supplier_id` to the `procurements` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_amount` to the `procurements` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `procurements` table without a default value. This is not possible if the table is not empty.
  - Added the required column `material_id` to the `production_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `record_date` to the `production_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `site_id` to the `production_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `production_records` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `shift` on the `production_records` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `site_code` to the `sites` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `sites` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `suppliers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `system_config` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `users` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `vehicles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `vehicle_code` to the `vehicles` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `type` on the `vehicles` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "public"."user_role" AS ENUM ('admin', 'manager', 'supervisor', 'operator', 'viewer');

-- CreateEnum
CREATE TYPE "public"."employee_status" AS ENUM ('active', 'inactive', 'terminated', 'on_leave');

-- CreateEnum
CREATE TYPE "public"."vehicle_status" AS ENUM ('active', 'maintenance', 'retired', 'out_of_service');

-- CreateEnum
CREATE TYPE "public"."vehicle_type" AS ENUM ('truck', 'excavator', 'bulldozer', 'loader', 'drill', 'crusher', 'conveyor', 'generator', 'pump', 'other');

-- CreateEnum
CREATE TYPE "public"."shift_type" AS ENUM ('day', 'night', 'swing');

-- CreateEnum
CREATE TYPE "public"."production_status" AS ENUM ('planned', 'in_progress', 'completed', 'cancelled', 'on_hold');

-- CreateEnum
CREATE TYPE "public"."maintenance_type" AS ENUM ('preventive', 'corrective', 'emergency', 'overhaul');

-- CreateEnum
CREATE TYPE "public"."maintenance_status" AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled', 'pending_parts');

-- CreateEnum
CREATE TYPE "public"."attendance_status" AS ENUM ('present', 'absent', 'late', 'half_day', 'overtime');

-- CreateEnum
CREATE TYPE "public"."leave_type" AS ENUM ('annual', 'sick', 'maternity', 'paternity', 'emergency', 'unpaid');

-- CreateEnum
CREATE TYPE "public"."leave_status" AS ENUM ('pending', 'approved', 'rejected', 'cancelled');

-- CreateEnum
CREATE TYPE "public"."payroll_status" AS ENUM ('draft', 'processed', 'paid', 'cancelled');

-- CreateEnum
CREATE TYPE "public"."procurement_status" AS ENUM ('requested', 'approved', 'ordered', 'received', 'cancelled');

-- CreateEnum
CREATE TYPE "public"."invoice_status" AS ENUM ('draft', 'sent', 'paid', 'overdue', 'cancelled');

-- CreateEnum
CREATE TYPE "public"."alert_severity" AS ENUM ('low', 'medium', 'high', 'critical');

-- CreateEnum
CREATE TYPE "public"."alert_status" AS ENUM ('active', 'acknowledged', 'resolved', 'dismissed');

-- DropForeignKey
ALTER TABLE "public"."attendance_records" DROP CONSTRAINT "attendance_records_employeeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."audit_logs" DROP CONSTRAINT "audit_logs_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."employees" DROP CONSTRAINT "employees_siteId_fkey";

-- DropForeignKey
ALTER TABLE "public"."employees" DROP CONSTRAINT "employees_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."fuel_transactions" DROP CONSTRAINT "fuel_transactions_driverId_fkey";

-- DropForeignKey
ALTER TABLE "public"."fuel_transactions" DROP CONSTRAINT "fuel_transactions_siteId_fkey";

-- DropForeignKey
ALTER TABLE "public"."fuel_transactions" DROP CONSTRAINT "fuel_transactions_vehicleId_fkey";

-- DropForeignKey
ALTER TABLE "public"."gps_tracking" DROP CONSTRAINT "gps_tracking_siteId_fkey";

-- DropForeignKey
ALTER TABLE "public"."gps_tracking" DROP CONSTRAINT "gps_tracking_vehicleId_fkey";

-- DropForeignKey
ALTER TABLE "public"."inventory_items" DROP CONSTRAINT "inventory_items_materialId_fkey";

-- DropForeignKey
ALTER TABLE "public"."invoices" DROP CONSTRAINT "invoices_customerId_fkey";

-- DropForeignKey
ALTER TABLE "public"."leave_requests" DROP CONSTRAINT "leave_requests_employeeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."maintenance_records" DROP CONSTRAINT "maintenance_records_siteId_fkey";

-- DropForeignKey
ALTER TABLE "public"."maintenance_records" DROP CONSTRAINT "maintenance_records_technicianId_fkey";

-- DropForeignKey
ALTER TABLE "public"."maintenance_records" DROP CONSTRAINT "maintenance_records_vehicleId_fkey";

-- DropForeignKey
ALTER TABLE "public"."payroll_records" DROP CONSTRAINT "payroll_records_employeeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."procurement_items" DROP CONSTRAINT "procurement_items_materialId_fkey";

-- DropForeignKey
ALTER TABLE "public"."procurement_items" DROP CONSTRAINT "procurement_items_procurementId_fkey";

-- DropForeignKey
ALTER TABLE "public"."procurements" DROP CONSTRAINT "procurements_supplierId_fkey";

-- DropForeignKey
ALTER TABLE "public"."production_records" DROP CONSTRAINT "production_records_materialId_fkey";

-- DropForeignKey
ALTER TABLE "public"."production_records" DROP CONSTRAINT "production_records_operatorId_fkey";

-- DropForeignKey
ALTER TABLE "public"."production_records" DROP CONSTRAINT "production_records_siteId_fkey";

-- DropForeignKey
ALTER TABLE "public"."production_records" DROP CONSTRAINT "production_records_vehicleId_fkey";

-- DropForeignKey
ALTER TABLE "public"."vehicles" DROP CONSTRAINT "vehicles_siteId_fkey";

-- DropIndex
DROP INDEX "public"."attendance_records_employeeId_date_key";

-- DropIndex
DROP INDEX "public"."employees_employeeCode_key";

-- DropIndex
DROP INDEX "public"."employees_userId_key";

-- DropIndex
DROP INDEX "public"."invoices_invoiceNo_key";

-- DropIndex
DROP INDEX "public"."maintenance_records_workOrderNo_key";

-- DropIndex
DROP INDEX "public"."procurements_orderNo_key";

-- DropIndex
DROP INDEX "public"."sites_siteCode_key";

-- DropIndex
DROP INDEX "public"."vehicles_vehicleCode_key";

-- AlterTable
ALTER TABLE "public"."alerts" DROP COLUMN "createdAt",
DROP COLUMN "entityId",
DROP COLUMN "entityType",
DROP COLUMN "resolvedAt",
DROP COLUMN "triggeredAt",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "entity_id" TEXT,
ADD COLUMN     "entity_type" TEXT,
ADD COLUMN     "resolved_at" TIMESTAMP(3),
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "triggered_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
DROP COLUMN "severity",
ADD COLUMN     "severity" "public"."alert_severity" NOT NULL DEFAULT 'low',
DROP COLUMN "status",
ADD COLUMN     "status" "public"."alert_status" NOT NULL DEFAULT 'active';

-- AlterTable
ALTER TABLE "public"."attendance_records" DROP COLUMN "checkIn",
DROP COLUMN "checkOut",
DROP COLUMN "createdAt",
DROP COLUMN "employeeId",
DROP COLUMN "hoursWorked",
DROP COLUMN "updatedAt",
ADD COLUMN     "check_in" TIMESTAMP(3),
ADD COLUMN     "check_out" TIMESTAMP(3),
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "employee_id" TEXT NOT NULL,
ADD COLUMN     "hours_worked" DECIMAL(4,2),
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."attendance_status" NOT NULL DEFAULT 'present';

-- AlterTable
ALTER TABLE "public"."audit_logs" DROP COLUMN "newValues",
DROP COLUMN "oldValues",
DROP COLUMN "recordId",
DROP COLUMN "tableName",
DROP COLUMN "userId",
ADD COLUMN     "new_values" TEXT,
ADD COLUMN     "old_values" TEXT,
ADD COLUMN     "record_id" TEXT NOT NULL,
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "table_name" TEXT NOT NULL,
ADD COLUMN     "user_id" TEXT;

-- AlterTable
ALTER TABLE "public"."customers" DROP COLUMN "contactName",
DROP COLUMN "createdAt",
DROP COLUMN "isActive",
DROP COLUMN "updatedAt",
ADD COLUMN     "contact_name" TEXT,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."employees" DROP COLUMN "createdAt",
DROP COLUMN "dateOfBirth",
DROP COLUMN "employeeCode",
DROP COLUMN "firstName",
DROP COLUMN "hireDate",
DROP COLUMN "lastName",
DROP COLUMN "siteId",
DROP COLUMN "updatedAt",
DROP COLUMN "userId",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "date_of_birth" TIMESTAMP(3),
ADD COLUMN     "employee_code" TEXT NOT NULL,
ADD COLUMN     "first_name" TEXT NOT NULL,
ADD COLUMN     "hire_date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "last_name" TEXT NOT NULL,
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "user_id" TEXT,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."employee_status" NOT NULL DEFAULT 'active';

-- AlterTable
ALTER TABLE "public"."fuel_transactions" DROP COLUMN "createdAt",
DROP COLUMN "driverId",
DROP COLUMN "pricePerUnit",
DROP COLUMN "siteId",
DROP COLUMN "totalCost",
DROP COLUMN "updatedAt",
DROP COLUMN "vehicleId",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "driver_id" TEXT,
ADD COLUMN     "price_per_unit" DECIMAL(8,2) NOT NULL,
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "total_cost" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "vehicle_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."gps_tracking" DROP COLUMN "createdAt",
DROP COLUMN "siteId",
DROP COLUMN "vehicleId",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "vehicle_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."inventory_items" DROP COLUMN "createdAt",
DROP COLUMN "lastUpdated",
DROP COLUMN "materialId",
DROP COLUMN "maxThreshold",
DROP COLUMN "minThreshold",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "last_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "material_id" TEXT NOT NULL,
ADD COLUMN     "max_threshold" DECIMAL(12,2),
ADD COLUMN     "min_threshold" DECIMAL(12,2),
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."invoices" DROP COLUMN "createdAt",
DROP COLUMN "customerId",
DROP COLUMN "dueDate",
DROP COLUMN "invoiceDate",
DROP COLUMN "invoiceNo",
DROP COLUMN "paidAmount",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "customer_id" TEXT NOT NULL,
ADD COLUMN     "due_date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "invoice_date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "invoice_no" TEXT NOT NULL,
ADD COLUMN     "paid_amount" DECIMAL(12,2),
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."invoice_status" NOT NULL DEFAULT 'draft';

-- AlterTable
ALTER TABLE "public"."leave_requests" DROP COLUMN "approvedAt",
DROP COLUMN "approvedBy",
DROP COLUMN "createdAt",
DROP COLUMN "employeeId",
DROP COLUMN "endDate",
DROP COLUMN "startDate",
DROP COLUMN "updatedAt",
ADD COLUMN     "approved_at" TIMESTAMP(3),
ADD COLUMN     "approved_by" TEXT,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "employee_id" TEXT NOT NULL,
ADD COLUMN     "end_date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "start_date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
DROP COLUMN "type",
ADD COLUMN     "type" "public"."leave_type" NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."leave_status" NOT NULL DEFAULT 'pending';

-- AlterTable
ALTER TABLE "public"."maintenance_records" DROP COLUMN "completionDate",
DROP COLUMN "createdAt",
DROP COLUMN "scheduledDate",
DROP COLUMN "siteId",
DROP COLUMN "startDate",
DROP COLUMN "technicianId",
DROP COLUMN "updatedAt",
DROP COLUMN "vehicleId",
DROP COLUMN "workOrderNo",
ADD COLUMN     "completion_date" TIMESTAMP(3),
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "scheduled_date" TIMESTAMP(3),
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "start_date" TIMESTAMP(3),
ADD COLUMN     "technician_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "vehicle_id" TEXT NOT NULL,
ADD COLUMN     "work_order_no" TEXT NOT NULL,
DROP COLUMN "type",
ADD COLUMN     "type" "public"."maintenance_type" NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."maintenance_status" NOT NULL DEFAULT 'scheduled';

-- AlterTable
ALTER TABLE "public"."materials" DROP COLUMN "createdAt",
DROP COLUMN "isActive",
DROP COLUMN "unitPrice",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "unit_price" DECIMAL(10,2),
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."payroll_records" DROP COLUMN "basicSalary",
DROP COLUMN "createdAt",
DROP COLUMN "employeeId",
DROP COLUMN "netSalary",
DROP COLUMN "payPeriod",
DROP COLUMN "processedAt",
DROP COLUMN "updatedAt",
ADD COLUMN     "basic_salary" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "employee_id" TEXT NOT NULL,
ADD COLUMN     "net_salary" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "pay_period" TEXT NOT NULL,
ADD COLUMN     "processed_at" TIMESTAMP(3),
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."payroll_status" NOT NULL DEFAULT 'draft';

-- AlterTable
ALTER TABLE "public"."procurement_items" DROP COLUMN "createdAt",
DROP COLUMN "materialId",
DROP COLUMN "procurementId",
DROP COLUMN "receivedQty",
DROP COLUMN "totalPrice",
DROP COLUMN "unitPrice",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "material_id" TEXT NOT NULL,
ADD COLUMN     "procurement_id" TEXT NOT NULL,
ADD COLUMN     "received_qty" DECIMAL(12,2),
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "total_price" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "unit_price" DECIMAL(10,2) NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."procurements" DROP COLUMN "createdAt",
DROP COLUMN "expectedDate",
DROP COLUMN "orderDate",
DROP COLUMN "orderNo",
DROP COLUMN "receivedDate",
DROP COLUMN "supplierId",
DROP COLUMN "totalAmount",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "expected_date" TIMESTAMP(3),
ADD COLUMN     "order_date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "order_no" TEXT NOT NULL,
ADD COLUMN     "received_date" TIMESTAMP(3),
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "supplier_id" TEXT NOT NULL,
ADD COLUMN     "total_amount" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."procurement_status" NOT NULL DEFAULT 'requested';

-- AlterTable
ALTER TABLE "public"."production_records" DROP COLUMN "createdAt",
DROP COLUMN "materialId",
DROP COLUMN "operatorId",
DROP COLUMN "recordDate",
DROP COLUMN "siteId",
DROP COLUMN "updatedAt",
DROP COLUMN "vehicleId",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "material_id" TEXT NOT NULL,
ADD COLUMN     "operator_id" TEXT,
ADD COLUMN     "record_date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "site_id" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "vehicle_id" TEXT,
DROP COLUMN "shift",
ADD COLUMN     "shift" "public"."shift_type" NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."production_status" NOT NULL DEFAULT 'planned';

-- AlterTable
ALTER TABLE "public"."sites" DROP COLUMN "createdAt",
DROP COLUMN "isActive",
DROP COLUMN "location",
DROP COLUMN "siteCode",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "site_code" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."suppliers" DROP COLUMN "contactName",
DROP COLUMN "createdAt",
DROP COLUMN "isActive",
DROP COLUMN "updatedAt",
ADD COLUMN     "contact_name" TEXT,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."system_config" DROP COLUMN "createdAt",
DROP COLUMN "dataType",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "data_type" TEXT NOT NULL DEFAULT 'string',
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "public"."users" DROP COLUMN "createdAt",
DROP COLUMN "isActive",
DROP COLUMN "lastLogin",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "last_login" TIMESTAMP(3),
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
DROP COLUMN "role",
ADD COLUMN     "role" "public"."user_role" NOT NULL DEFAULT 'viewer';

-- AlterTable
ALTER TABLE "public"."vehicles" DROP COLUMN "createdAt",
DROP COLUMN "fuelCapacity",
DROP COLUMN "purchaseDate",
DROP COLUMN "purchasePrice",
DROP COLUMN "registrationNo",
DROP COLUMN "serialNumber",
DROP COLUMN "siteId",
DROP COLUMN "updatedAt",
DROP COLUMN "vehicleCode",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "fuel_capacity" DECIMAL(10,2),
ADD COLUMN     "purchase_date" TIMESTAMP(3),
ADD COLUMN     "purchase_price" DECIMAL(12,2),
ADD COLUMN     "registration_no" TEXT,
ADD COLUMN     "serial_number" TEXT,
ADD COLUMN     "site_id" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "vehicle_code" TEXT NOT NULL,
DROP COLUMN "type",
ADD COLUMN     "type" "public"."vehicle_type" NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "public"."vehicle_status" NOT NULL DEFAULT 'active';

-- DropEnum
DROP TYPE "public"."AlertSeverity";

-- DropEnum
DROP TYPE "public"."AlertStatus";

-- DropEnum
DROP TYPE "public"."AttendanceStatus";

-- DropEnum
DROP TYPE "public"."EmployeeStatus";

-- DropEnum
DROP TYPE "public"."InvoiceStatus";

-- DropEnum
DROP TYPE "public"."LeaveStatus";

-- DropEnum
DROP TYPE "public"."LeaveType";

-- DropEnum
DROP TYPE "public"."MaintenanceStatus";

-- DropEnum
DROP TYPE "public"."MaintenanceType";

-- DropEnum
DROP TYPE "public"."PayrollStatus";

-- DropEnum
DROP TYPE "public"."ProcurementStatus";

-- DropEnum
DROP TYPE "public"."ProductionStatus";

-- DropEnum
DROP TYPE "public"."ShiftType";

-- DropEnum
DROP TYPE "public"."UserRole";

-- DropEnum
DROP TYPE "public"."VehicleStatus";

-- DropEnum
DROP TYPE "public"."VehicleType";

-- CreateIndex
CREATE UNIQUE INDEX "attendance_records_employee_id_date_key" ON "public"."attendance_records"("employee_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "employees_employee_code_key" ON "public"."employees"("employee_code");

-- CreateIndex
CREATE UNIQUE INDEX "employees_user_id_key" ON "public"."employees"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_invoice_no_key" ON "public"."invoices"("invoice_no");

-- CreateIndex
CREATE UNIQUE INDEX "maintenance_records_work_order_no_key" ON "public"."maintenance_records"("work_order_no");

-- CreateIndex
CREATE UNIQUE INDEX "procurements_order_no_key" ON "public"."procurements"("order_no");

-- CreateIndex
CREATE UNIQUE INDEX "sites_site_code_key" ON "public"."sites"("site_code");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_vehicle_code_key" ON "public"."vehicles"("vehicle_code");

-- AddForeignKey
ALTER TABLE "public"."users" ADD CONSTRAINT "users_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."employees" ADD CONSTRAINT "employees_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."employees" ADD CONSTRAINT "employees_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."vehicles" ADD CONSTRAINT "vehicles_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."materials" ADD CONSTRAINT "materials_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."suppliers" ADD CONSTRAINT "suppliers_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."customers" ADD CONSTRAINT "customers_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."production_records" ADD CONSTRAINT "production_records_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."production_records" ADD CONSTRAINT "production_records_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."production_records" ADD CONSTRAINT "production_records_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."production_records" ADD CONSTRAINT "production_records_operator_id_fkey" FOREIGN KEY ("operator_id") REFERENCES "public"."employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."maintenance_records" ADD CONSTRAINT "maintenance_records_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."maintenance_records" ADD CONSTRAINT "maintenance_records_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."maintenance_records" ADD CONSTRAINT "maintenance_records_technician_id_fkey" FOREIGN KEY ("technician_id") REFERENCES "public"."employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."fuel_transactions" ADD CONSTRAINT "fuel_transactions_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."fuel_transactions" ADD CONSTRAINT "fuel_transactions_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."fuel_transactions" ADD CONSTRAINT "fuel_transactions_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "public"."employees"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."gps_tracking" ADD CONSTRAINT "gps_tracking_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."gps_tracking" ADD CONSTRAINT "gps_tracking_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."inventory_items" ADD CONSTRAINT "inventory_items_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."inventory_items" ADD CONSTRAINT "inventory_items_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."attendance_records" ADD CONSTRAINT "attendance_records_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."attendance_records" ADD CONSTRAINT "attendance_records_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."leave_requests" ADD CONSTRAINT "leave_requests_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."leave_requests" ADD CONSTRAINT "leave_requests_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payroll_records" ADD CONSTRAINT "payroll_records_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payroll_records" ADD CONSTRAINT "payroll_records_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."procurements" ADD CONSTRAINT "procurements_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."procurements" ADD CONSTRAINT "procurements_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."procurement_items" ADD CONSTRAINT "procurement_items_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."procurement_items" ADD CONSTRAINT "procurement_items_procurement_id_fkey" FOREIGN KEY ("procurement_id") REFERENCES "public"."procurements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."procurement_items" ADD CONSTRAINT "procurement_items_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."invoices" ADD CONSTRAINT "invoices_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."invoices" ADD CONSTRAINT "invoices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."alerts" ADD CONSTRAINT "alerts_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."audit_logs" ADD CONSTRAINT "audit_logs_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."system_config" ADD CONSTRAINT "system_config_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;
