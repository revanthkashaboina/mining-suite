/*
  Warnings:

  - The `po_number` column on the `purchase_orders` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "public"."purchase_orders" DROP COLUMN "po_number",
ADD COLUMN     "po_number" INTEGER,
ALTER COLUMN "po_date" DROP DEFAULT;

-- CreateIndex
CREATE UNIQUE INDEX "purchase_orders_po_number_key" ON "public"."purchase_orders"("po_number");
