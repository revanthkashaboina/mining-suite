-- CreateTable
CREATE TABLE "public"."fuel_tank" (
    "tank_id" TEXT NOT NULL,
    "location_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "capacity_liters" DECIMAL(12,2) NOT NULL,
    "min_level_liters" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "created_by" TEXT,
    "updated_by" TEXT,

    CONSTRAINT "fuel_tank_pkey" PRIMARY KEY ("tank_id")
);

-- CreateTable
CREATE TABLE "public"."_FuelTankToFuelTransaction" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_FuelTankToFuelTransaction_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "fuel_tank_location_id_name_key" ON "public"."fuel_tank"("location_id", "name");

-- CreateIndex
CREATE INDEX "_FuelTankToFuelTransaction_B_index" ON "public"."_FuelTankToFuelTransaction"("B");

-- AddForeignKey
ALTER TABLE "public"."fuel_tank" ADD CONSTRAINT "fuel_tank_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."fuel_tank" ADD CONSTRAINT "fuel_tank_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."fuel_tank" ADD CONSTRAINT "fuel_tank_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_FuelTankToFuelTransaction" ADD CONSTRAINT "_FuelTankToFuelTransaction_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."fuel_tank"("tank_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_FuelTankToFuelTransaction" ADD CONSTRAINT "_FuelTankToFuelTransaction_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."fuel_transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
