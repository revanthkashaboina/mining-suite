/*
  Warnings:

  - You are about to drop the `report_schema` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "public"."report_schema";

-- CreateTable
CREATE TABLE "public"."report_schemas" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "report_def" JSONB,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "created_by" TEXT,
    "updated_by" TEXT,

    CONSTRAINT "report_schemas_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."report_schemas" ADD CONSTRAINT "report_schemas_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."report_schemas" ADD CONSTRAINT "report_schemas_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
