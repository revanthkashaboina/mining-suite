-- CreateTable
CREATE TABLE "public"."report_schema" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "report_def" JSONB,

    CONSTRAINT "report_schema_pkey" PRIMARY KEY ("id")
);
