/*
  Warnings:

  - You are about to drop the column `odometer` on the `fuel_transactions` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."fuel_txn_type" AS ENUM ('OPENING', 'RECEIPT', 'ISSUE', 'TRANSFER_OUT', 'TRANSFER_IN', 'ADJUSTMENT_POS', 'ADJUSTMENT_NEG');

-- AlterTable
ALTER TABLE "public"."fuel_transactions" DROP COLUMN "odometer",
ADD COLUMN     "doc_date" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "doc_no" TEXT,
ADD COLUMN     "gps_lat" DECIMAL(9,6),
ADD COLUMN     "gps_lng" DECIMAL(9,6),
ADD COLUMN     "hourmeter_h" DECIMAL(12,2),
ADD COLUMN     "odometer_km" INTEGER,
ADD COLUMN     "qty_liters" DECIMAL(14,3),
ADD COLUMN     "tank_id" TEXT,
ADD COLUMN     "transfer_location_id" TEXT,
ADD COLUMN     "transfer_reason" TEXT,
ADD COLUMN     "txn_type" "public"."fuel_txn_type";

-- AddForeignKey
ALTER TABLE "public"."fuel_transactions" ADD CONSTRAINT "fuel_transactions_tank_id_fkey" FOREIGN KEY ("tank_id") REFERENCES "public"."fuel_tank"("tank_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."fuel_transactions" ADD CONSTRAINT "fuel_transactions_transfer_location_id_fkey" FOREIGN KEY ("transfer_location_id") REFERENCES "public"."locations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
