-- AlterTable
ALTER TABLE "public"."fuel_transactions" ADD COLUMN     "remarks" TEXT,
ALTER COLUMN "fuel_type" SET DEFAULT 'Diesel';

-- AlterTable
ALTER TABLE "public"."production_records" ADD COLUMN     "breakdown_hours" INTEGER,
ADD COLUMN     "cmr" INTEGER,
ADD COLUMN     "engage_hours" INTEGER,
ADD COLUMN     "hsd_consumed_liters" DECIMAL(10,2),
ADD COLUMN     "imr" INTEGER,
ADD COLUMN     "machine_breakdown_details" TEXT,
ADD COLUMN     "other_hours" INTEGER,
ADD COLUMN     "other_tonnage" INTEGER,
ADD COLUMN     "other_trips" INTEGER,
ADD COLUMN     "production_hours" INTEGER,
ADD COLUMN     "production_tonnage" INTEGER,
ADD COLUMN     "production_trips" INTEGER,
ADD COLUMN     "tire_punctures" INTEGER,
ADD COLUMN     "total_hours" INTEGER;

-- AlterTable
ALTER TABLE "public"."vehicles" ALTER COLUMN "fuel_type" SET DEFAULT 'Diesel';
