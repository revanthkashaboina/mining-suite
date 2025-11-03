// // app/api/windows/[windowId]/lookups/[fieldName]/search/route.ts
// import { NextRequest, NextResponse } from "next/server";
// import { PrismaClient, Prisma } from "@prisma/client";

// const prisma = new PrismaClient();

// // Helper to check if a string is a UUID
// function isUUID(str: string): boolean {
//   const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
//   return uuidRegex.test(str);
// }

// export async function GET(
//   req: NextRequest,
//   { params }: { params: { windowId: string; fieldName: string } }
// ) {
//   const { windowId, fieldName } = params;
//   const url = new URL(req.url);

//   console.log("url=====================", url);

//   const q = url.searchParams.get("q") || "";
//   const page = parseInt(url.searchParams.get("page") || "1", 10);
//   const pageSize = Math.min(parseInt(url.searchParams.get("pageSize") || "20", 10), 100);
//   const sortParam = url.searchParams.get("sort") || "name.asc" || "department_name.asc";
//   const filters = parseJSON(url.searchParams.get("filters"));
//   const context = parseJSON(url.searchParams.get("context"));
//   const dependsOn = parseJSON(url.searchParams.get("dependsOn"));

//   try {
//     let modelName = windowId.toLowerCase();
//     let relatedModel;

//     // Check if windowId is a UUID
//     if (isUUID(windowId)) {
//       // In this case, fieldName is the model name
//       modelName = fieldName.toLowerCase();
//       relatedModel = Prisma.dmmf.datamodel.models.find(
//         (m) => m.name.toLowerCase() === modelName || m.dbName?.toLowerCase() === modelName
//       );
//       if (!relatedModel) {
//         return NextResponse.json({ success: false, error: `Model ${fieldName} not found` }, { status: 400 });
//       }
//     } else {
//       // Existing logic for non-UUID windowId
//       const dmmfModel = Prisma.dmmf.datamodel.models.find(
//         (m) => m.name.toLowerCase() === modelName || m.dbName?.toLowerCase() === modelName
//       );

//       if (!dmmfModel) {
//         return NextResponse.json({ success: false, error: `Model ${windowId} not found` }, { status: 400 });
//       }

//       const relationField = dmmfModel.fields.find((f) => f.name === fieldName);
//       if (!relationField || !relationField.relationName) {
//         return NextResponse.json(
//           { success: false, error: `Field ${fieldName} is not a valid lookup relation in ${windowId}` },
//           { status: 400 }
//         );
//       }

//       relatedModel = Prisma.dmmf.datamodel.models.find((m) => m.name === relationField.type);
//       if (!relatedModel) {
//         return NextResponse.json({ success: false, error: `Related model for ${fieldName} not found` }, { status: 400 });
//       }
//     }

//     const Model = prisma[relatedModel.name as keyof typeof prisma] as any;

//     // Identify display field
//     const possibleDisplayFields = ["name", "title", "code", "username", "displayName"];
//     const displayField =
//       possibleDisplayFields.find((f) => relatedModel.fields.some((rf) => rf.name === f)) || "id";

//     // Construct where clause
//     const where: any = {};

//     if (q) {
//       where[displayField] = { contains: q, mode: "insensitive" };
//     }

//     // Add filters
//     if (filters && typeof filters === "object") {
//       Object.assign(where, filters);
//     }

//     // Add dependency filters (for cascading selects)
//     if (dependsOn && typeof dependsOn === "object") {
//       Object.assign(where, dependsOn);
//     }

//     // Sorting
//     const [sortField, sortDirRaw] = sortParam.replace("-", "").split(".");
//     const sortDirection = sortParam.startsWith("-") ? "desc" : sortDirRaw || "asc";

//     // Pagination
//     const skip = (page - 1) * pageSize;
//     const take = pageSize;

//     const [items, totalCount] = await Promise.all([
//       Model.findMany({
//         where,
//         select: { id: true, [displayField]: true },
//         orderBy: { [sortField || displayField]: sortDirection },
//         skip,
//         take,
//       }),
//       Model.count({ where }),
//     ]);

//     return NextResponse.json({
//       success: true,
//       meta: { page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) },
//       data: items.map((i: any) => ({ id: i.id, name: i[displayField] })),
//     });
//   } catch (error) {
//     console.error(`Error in lookup search for ${windowId}.${fieldName}:`, error);
//     return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
//   } finally {
//     await prisma.$disconnect();
//   }
// }

// // Helper to safely parse JSON params
// function parseJSON(value: string | null): any {
//   if (!value) return null;
//   try {
//     return JSON.parse(value);
//   } catch {
//     return null;
//   }
// }



// app/api/windows/[windowId]/lookups/[fieldName]/search/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

// Helper to check if a string is a UUID
function isUUID(str: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

export async function GET(
  req: NextRequest,
  { params }: { params: { windowId: string; fieldName: string } }
) {
  const { windowId, fieldName } = params;
  const url = new URL(req.url);

  console.log("url=====================", url);

  const q = url.searchParams.get("q") || "";
  const page = parseInt(url.searchParams.get("page") || "1", 10);
  const pageSize = Math.min(parseInt(url.searchParams.get("pageSize") || "20", 10), 100);
  const sortParam = url.searchParams.get("sort") || "name.asc";
  const filters = parseJSON(url.searchParams.get("filters"));
  const context = parseJSON(url.searchParams.get("context"));
  const dependsOn = parseJSON(url.searchParams.get("dependsOn"));

  try {
    let modelName = windowId.toLowerCase();
    let relatedModel;

    // Check if windowId is a UUID
    if (isUUID(windowId)) {
      // In this case, fieldName is the model name
      modelName = fieldName.toLowerCase();
      relatedModel = Prisma.dmmf.datamodel.models.find(
        (m) => m.name.toLowerCase() === modelName || m.dbName?.toLowerCase() === modelName
      );
      if (!relatedModel) {
        return NextResponse.json({ success: false, error: `Model ${fieldName} not found` }, { status: 400 });
      }
    } else {
      // Existing logic for non-UUID windowId
      const dmmfModel = Prisma.dmmf.datamodel.models.find(
        (m) => m.name.toLowerCase() === modelName || m.dbName?.toLowerCase() === modelName
      );

      if (!dmmfModel) {
        return NextResponse.json({ success: false, error: `Model ${windowId} not found` }, { status: 400 });
      }

      const relationField = dmmfModel.fields.find((f) => f.name === fieldName);
      if (!relationField || !relationField.relationName) {
        return NextResponse.json(
          { success: false, error: `Field ${fieldName} is not a valid lookup relation in ${windowId}` },
          { status: 400 }
        );
      }

      relatedModel = Prisma.dmmf.datamodel.models.find((m) => m.name === relationField.type);
      if (!relatedModel) {
        return NextResponse.json({ success: false, error: `Related model for ${fieldName} not found` }, { status: 400 });
      }
    }

    const Model = prisma[relatedModel.name as keyof typeof prisma] as any;

    // Identify display field with improved heuristic
    const possibleDisplayFields = ["name", "title", "code", "username", "displayName"];
    let displayField = possibleDisplayFields.find((f) =>
      relatedModel.fields.find((rf) => rf.name === f && rf.kind === "scalar" && rf.type === "String")
    ) || null;

    if (!displayField) {
      const nameField = relatedModel.fields.find(
        (rf) => rf.kind === "scalar" && rf.type === "String" && rf.name.toLowerCase().includes("name")
      );
      displayField = nameField ? nameField.name : "id";
    }

    // Construct where clause
    const where: any = {};

    if (q) {
      where[displayField] = { contains: q, mode: "insensitive" };
    }

    // Add filters
    if (filters && typeof filters === "object") {
      Object.assign(where, filters);
    }

    // Add dependency filters (for cascading selects)
    if (dependsOn && typeof dependsOn === "object") {
      Object.assign(where, dependsOn);
    }

    // Sorting
    const [sortFieldRaw, sortDirRaw] = sortParam.replace("-", "").split(".");
    let sortField = sortFieldRaw;
    const sortDirection = sortParam.startsWith("-") ? "desc" : sortDirRaw || "asc";

    let orderByField = sortField || displayField;
    const sortFieldInfo = relatedModel.fields.find((f) => f.name === orderByField && f.kind === "scalar");
    if (!sortFieldInfo) {
      orderByField = displayField;
      const displayFieldInfo = relatedModel.fields.find((f) => f.name === displayField && f.kind === "scalar");
      if (!displayFieldInfo) {
        orderByField = "id";
      }
    }

    // Pagination
    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const [items, totalCount] = await Promise.all([
      Model.findMany({
        where,
        select: { id: true, [displayField]: true },
        orderBy: { [orderByField]: sortDirection },
        skip,
        take,
      }),
      Model.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      meta: { page, pageSize, totalCount, totalPages: Math.ceil(totalCount / pageSize) },
      data: items.map((i: any) => ({ id: i.id, name: i[displayField] })),
    });
  } catch (error) {
    console.error(`Error in lookup search for ${windowId}.${fieldName}:`, error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

// Helper to safely parse JSON params
function parseJSON(value: string | null): any {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}