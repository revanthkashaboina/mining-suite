import { NextRequest, NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";

const prisma = new PrismaClient();

// Validate report_def JSON structure
function validateReportDef(reportDef: any): string[] {
  const errors: string[] = [];

  if (!reportDef) {
    errors.push("report_def is required");
    return errors;
  }

  // Basic validation for ReportDefinition structure
  if (typeof reportDef !== "object") {
    errors.push("report_def must be a valid JSON object");
  } else {
    if (!reportDef.id) errors.push("report_def.id is required");
    if (!reportDef.reportName) errors.push("report_def.reportName is required");
    if (!reportDef.type) errors.push("report_def.type is required");
    if (!Array.isArray(reportDef.filtersConfiguration)) errors.push("report_def.filtersConfiguration must be an array");
    if (!Array.isArray(reportDef.queryConfiguration)) errors.push("report_def.queryConfiguration must be an array");
    if (!reportDef.displayConfiguration) errors.push("report_def.displayConfiguration is required");
  }

  return errors;
}

// Validate 32-character UUID
function isValidUUID(id: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id) && id.length === 36; // 32 chars + 4 hyphens
}

// Convert DateTime fields to ISO format
function convertDateFieldsToISO(obj: Record<string, any>) {
  if (!obj) return;
  Object.keys(obj).forEach((key) => {
    if (key === "report_def" && obj[key]) {
      // Parse and validate date fields within report_def JSON
      const reportDef = typeof obj[key] === "string" ? JSON.parse(obj[key]) : obj[key];
      reportDef.queryConfiguration?.forEach((query: any) => {
        query.outputFields?.forEach((field: any) => {
          if (field.type === "Date" && field.value) {
            field.value = new Date(field.value).toISOString();
          }
        });
      });
      obj[key] = reportDef;
    }
  });
}

export async function GET(req: NextRequest, { params }: { params: { windowId: string } }) {
  const { windowId } = params;
  console.log("windowId======================", windowId);

  if (windowId.toLowerCase() !== "report_schema") {
    return NextResponse.json({ success: false, error: "Invalid windowId. Expected 'report_schema'" }, { status: 400 });
  }

  try {
    const url = new URL(req.url);
    const search = url.searchParams.get("search");
    const filters = url.searchParams.get("filters") ? JSON.parse(url.searchParams.get("filters") as string) : [];
    const sorts = url.searchParams.get("sorts") ? JSON.parse(url.searchParams.get("sorts") as string) : [];

    // Build where clause
    const where: any = {};
    if (filters?.length) {
      filters.forEach((f: any) => {
        if (f.field === "name") {
          where.name = { contains: f.value, mode: "insensitive" };
        }
      });
    }

    if (search) {
      where.OR = [{ name: { contains: search, mode: "insensitive" } }];
    }

    // Build orderBy clause
    const orderBy = sorts?.length
      ? sorts
          .filter((s: any) => s.field === "name") // Only allow sorting on name for now
          .map((s: any) => ({ [s.field]: s.direction }))
      : [{ id: "desc" }];

    const data = await prisma.report_schema.findMany({
      where,
      orderBy,
    });

    // Convert report_def to JSON if stored as string
    const processedData = data.map((record) => ({
      ...record,
      report_def: typeof record.report_def === "string" ? JSON.parse(record.report_def) : record.report_def,
    }));

    return NextResponse.json({ success: true, data: processedData });
  } catch (error) {
    console.error(`Error in GET /api/windows/${windowId}/reports:`, error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(req: NextRequest, { params }: { params: { windowId: string } }) {
  const { windowId } = params;

  if (windowId.toLowerCase() !== "report_schema") {
    return NextResponse.json({ success: false, error: "Invalid windowId. Expected 'report_schema'" }, { status: 400 });
  }

  try {
    const body = await req.json();
    console.log('body==>',body)
    const { data } = body;

    if (!data) {
      return NextResponse.json({ success: false, error: "Data is required" }, { status: 400 });
    }

    // Validate required fields
    if (!data.reportName) {
      return NextResponse.json({ success: false, error: "Name is required" }, { status: 400 });
    }

    // Validate report_def JSON
    const reportDefErrors = validateReportDef(data.report_def);
    if (reportDefErrors.length > 0) {
      return NextResponse.json({ success: false, error: reportDefErrors.join(", ") }, { status: 400 });
    }

    // Handle ID: Use provided ID if valid 32-character UUID, otherwise generate a new one
    let recordId = data.id;
    if (!recordId || !isValidUUID(recordId)) {
      recordId = uuidv4(); // Generate a new 32-character UUID
    }

    // Convert DateTime fields
    convertDateFieldsToISO(data);

    const record = await prisma.report_schema.create({
      data: {
        id: recordId,
        name: data.reportName,
        report_def: data.report_def,
      },
    });

    // Convert report_def to JSON for response
    const processedRecord = {
      ...record,
      report_def: typeof record.report_def === "string" ? JSON.parse(record.report_def) : record.report_def,
    };

    return NextResponse.json({ success: true, data: processedRecord });
  } catch (error) {
    console.error(`Error in POST /api/windows/${windowId}/reports:`, error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: `Unique constraint failed on ${error.meta?.target}` },
        { status: 400 }
      );
    }
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}