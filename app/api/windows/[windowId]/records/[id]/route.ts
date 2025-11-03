// app/api/windows/[windowId]/records/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";
import path from "path";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const excludedRelationsByModel: { [key: string]: string[] } = {
  user: [],
};

// 🔹 Convert only DateTime fields to ISO
function convertDateFieldsToISO(obj: Record<string, any>, dmmfModel: any) {
  if (!obj) return;
  Object.keys(obj).forEach((key) => {
    const field = dmmfModel.fields.find((f: any) => f.name === key);
    if (!field) return;
    if (field.type === "DateTime" && obj[key] != null) {
      obj[key] = new Date(obj[key]).toISOString();
    }
  });
}

// 🔹 Generate dynamic schema from Prisma DMMF
function generateDynamicSchema(dmmfModel: any) {
  const schemaFields = dmmfModel.fields
    .filter((field: any) => field.kind === "scalar" || field.kind === "object")
    .map((field: any) => {
      const schemaField: any = {
        name: field.name,
        label: field.name.replace(/_/g, " ").replace(/\b\w/g, (c:any) => c.toUpperCase()),
        required: !field.isNullable && !field.isId && !field.isUpdatedAt && !field.hasDefaultValue,
      };

      // Map Prisma types to schema field types
      switch (field.type) {
        case "String":
          schemaField.type = field.isList ? "select" : "string";
          if (field.isList) {
            // For list fields, you might want to fetch options dynamically or leave empty
            schemaField.options = []; // Placeholder; extend if options are needed
          }
          break;
        case "Int":
        case "Float":
        case "Decimal":
          schemaField.type = "number";
          break;
        case "Boolean":
          schemaField.type = "boolean";
          break;
        case "DateTime":
          schemaField.type = "datetime";
          break;
        default:
          if (field.kind === "object") {
            schemaField.type = "select";
            schemaField.references = field.type; // Indicates a relation
            schemaField.options = []; // Placeholder; extend if options are needed
          }
          break;
      }

      return schemaField;
    });

  return { fields: schemaFields };
}

export async function GET(req: NextRequest, { params }: { params: { windowId: string; id: string } }) {
  const { windowId, id } = params;

  // Safeguard for undefined windowId
  if (!windowId) {
    return NextResponse.json({ success: false, error: "windowId parameter is missing" }, { status: 400 });
  }

  try {
    const modelName = windowId.toLowerCase();
    const dmmfModel = Prisma.dmmf.datamodel.models.find(
      (m) => m.name.toLowerCase() === modelName || m.dbName?.toLowerCase() === modelName
    );

    if (!dmmfModel) {
      return NextResponse.json({ success: false, error: `Model ${windowId} not found` }, { status: 400 });
    }

    const Model = prisma[dmmfModel.name as keyof typeof prisma] as any;
    if (!Model) {
      return NextResponse.json({ success: false, error: `Model ${windowId} not found in Prisma client` }, { status: 400 });
    }

    const url = new URL(req.url);
    const includeParam = url.searchParams.get("include");
    let includeRelations: string[] = includeParam ? includeParam.split(",").map((rel) => rel.trim()) : [];

    if (!includeParam) {
      includeRelations = dmmfModel.fields
        .filter(
          (field) =>
            field.relationName &&
            field.relationFromFields &&
            field.relationFromFields.length > 0 &&
            !field.isList
        )
        .map((field) => field.name);
    }

    const validRelations = dmmfModel.fields.filter((field) => field.relationName).map((field) => field.name);
    const invalidRelations = includeRelations.filter((rel) => !validRelations.includes(rel));

    if (invalidRelations.length > 0) {
      return NextResponse.json(
        { success: false, error: `Invalid relations for ${windowId}: ${invalidRelations.join(", ")}` },
        { status: 400 }
      );
    }

    const excludedRelations = excludedRelationsByModel[dmmfModel.name.toLowerCase()] || [];
    includeRelations = includeRelations.filter((rel) => !excludedRelations.includes(rel));

    const include = includeRelations.reduce((acc, rel) => {
      const relationField = dmmfModel.fields.find((f) => f.name === rel);
      if (!relationField || !relationField.relationName) return acc;

      const relatedModel = Prisma.dmmf.datamodel.models.find((m) => m.name === relationField.type);
      if (!relatedModel) return acc;

      const possibleDisplayFields = ["name", "username", "title", "displayName"];
      const displayField =
        possibleDisplayFields.find((f) =>
          relatedModel.fields.some((rf) => rf.name === f && rf.kind === "scalar")
        ) || "id";

      acc[rel] = { select: { id: true, [displayField]: true } };
      return acc;
    }, {} as Record<string, any>);

    const data = await Model.findUnique({
      where: { id },
      ...(includeRelations.length > 0 && { include }),
    });

    if (!data) {
      return NextResponse.json({ success: false, error: `Record with ID ${id} not found` }, { status: 404 });
    }

    const processedData = { ...data };
    includeRelations.forEach((rel) => {
      if (processedData[rel]) {
        const relationField = dmmfModel.fields.find((f) => f.name === rel);
        const relatedModel = Prisma.dmmf.datamodel.models.find((m) => m.name === relationField?.type);
        if (!relatedModel) return;

        const possibleDisplayFields = ["name", "username", "title", "displayName"];
        const displayField =
          possibleDisplayFields.find((f) =>
            relatedModel.fields.some((rf) => rf.name === f && rf.kind === "scalar")
          ) || "id";

        processedData[rel] = {
          id: processedData[rel].id,
          name: processedData[rel][displayField],
        };
      }
    });

    return NextResponse.json({ success: true, data: processedData });
  } catch (error) {
    console.error(`Error in GET /api/windows/${windowId}/records/${id}:`, error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export async function PUT(req: NextRequest, { params }: { params: { windowId: string; id: string } }) {
  const { windowId, id } = params;

  // Safeguard for undefined windowId
  if (!windowId) {
    return NextResponse.json({ success: false, error: "windowId parameter is missing" }, { status: 400 });
  }

  try {
    const modelName = windowId.toLowerCase();
    const dmmfModel = Prisma.dmmf.datamodel.models.find(
      (m) => m.name.toLowerCase() === modelName || m.dbName?.toLowerCase() === modelName
    );

    if (!dmmfModel) {
      return NextResponse.json({ success: false, error: `Model ${windowId} not found` }, { status: 400 });
    }

    const Model = prisma[dmmfModel.name as keyof typeof prisma] as any;
    if (!Model) {
      return NextResponse.json({ success: false, error: `Model ${windowId} not found in Prisma client` }, { status: 400 });
    }

    const body = await req.json();
    const { data } = body;

    // Convert DateTime fields to ISO format
    convertDateFieldsToISO(data, dmmfModel);

    // Generate dynamic schema
    const schema = generateDynamicSchema(dmmfModel);

    // Validate input using existing function
    const validationErrors = validateInput(data, schema.fields, id !== "undefined" && id !== "null");
    if (validationErrors.length > 0) {
      return NextResponse.json({ success: false, error: validationErrors.join(", ") }, { status: 400 });
    }

    // Prepare data for Prisma using existing function
    const prismaData = preparePrismaData(data, schema.fields);

    // Hash password for user model if present
    if (windowId.toLowerCase() === "user" && prismaData.password) {
      prismaData.password = await bcrypt.hash(prismaData.password, 10);
    }

    let result;
    if (id && id !== "undefined" && id !== "null") {
      // Update existing record
      result = await Model.update({
        where: { id },
        data: prismaData,
      });
    } else {
      // Create new record
      result = await Model.create({ data: prismaData });
    }

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error(`Error in PUT /api/windows/${windowId}/records/${id}:`, error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { success: false, error: `Unique constraint failed on ${error.meta?.target}` },
          { status: 400 }
        );
      }
      if (error.code === "P2025") {
        return NextResponse.json(
          { success: false, error: `Record not found for ID ${id}` },
          { status: 404 }
        );
      }
    }

    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { windowId: string; id: string } }) {
  const { windowId, id } = params;

  // Safeguard for undefined windowId
  if (!windowId) {
    return NextResponse.json({ success: false, error: "windowId parameter is missing" }, { status: 400 });
  }

  try {
    const modelName = windowId.toLowerCase();
    const dmmfModel = Prisma.dmmf.datamodel.models.find(
      (m) => m.name.toLowerCase() === modelName || m.dbName?.toLowerCase() === modelName
    );

    if (!dmmfModel) {
      return NextResponse.json({ success: false, error: `Model ${windowId} not found` }, { status: 400 });
    }

    const Model = prisma[dmmfModel.name as keyof typeof prisma] as any;
    if (!Model) {
      return NextResponse.json({ success: false, error: `Model ${windowId} not found in Prisma client` }, { status: 400 });
    }

    try {
      await Model.delete({ where: { id } });
      return NextResponse.json({ success: true });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
        return NextResponse.json(
          { success: false, error: `Record with ID ${id} not found` },
          { status: 404 }
        );
      }
      throw error;
    }
  } catch (error) {
    console.error(`Error in DELETE /api/windows/${windowId}/records/${id}:`, error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

function validateInput(body: any, schemaFields: any[], isUpdate = false): string[] {
  const errors: string[] = [];

  schemaFields.forEach((field) => {
    if (!isUpdate && field.required && (body[field.name] === undefined || body[field.name] === null)) {
      errors.push(`${field.label} is required`);
    }

    if (field.type === "select" && field.options && body[field.name] !== undefined) {
      if (!field.options.includes(body[field.name])) {
        errors.push(`${field.label} must be one of: ${field.options.join(", ")}`);
      }
    }

    if (body[field.name] !== undefined && body[field.name] !== null) {
      switch (field.type) {
        case "string":
        case "text":
        case "textarea":
          if (typeof body[field.name] !== "string") {
            errors.push(`${field.label} must be a string`);
          }
          break;
        case "number":
          if (typeof body[field.name] !== "number") {
            errors.push(`${field.label} must be a number`);
          }
          break;
        case "datetime":
          if (isNaN(Date.parse(body[field.name]))) {
            errors.push(`${field.label} must be a valid datetime`);
          }
          break;
        case "boolean":
          if (typeof body[field.name] !== "boolean") {
            errors.push(`${field.label} must be a boolean`);
          }
          break;
      }
    }
  });

  return errors;
}

function preparePrismaData(body: any, schemaFields: any[]): any {
  const data: any = {};
  schemaFields.forEach((field) => {
    if (body[field.name] !== undefined && body[field.name] !== null) {
      if (field.references) {
        data[field.name] = { connect: { id: body[field.name] } };
      } else {
        data[field.name] = body[field.name];
      }
    }
  });
  return data;
}