// app/api/windows/[windowId]/records/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

// Excluded relations per model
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

// 🔹 Build dynamic Prisma where
function buildPrismaWhere(dmmfModel: any, filters: any[], searchTerm?: string) {
  const where: any = {};

  if (filters?.length) {
    filters.forEach((f: any) => {
      const field = dmmfModel.fields.find((fld: any) => fld.name === f.field);
      if (!field) return;

      if (field.kind === "scalar") {
        if (field.type === "String") {
          where[f.field] = { contains: f.value, mode: "insensitive" };
        } else {
          where[f.field] = f.value;
        }
      }
    });
  }

  if (searchTerm) {
    const stringFields = dmmfModel.fields.filter((f: any) => f.kind === "scalar" && f.type === "String");
    if (stringFields.length) {
      where.OR = stringFields.map((f: any) => ({
        [f.name]: { contains: searchTerm, mode: "insensitive" },
      }));
    }
  }

  return where;
}

// 🔹 Build dynamic orderBy
function buildPrismaOrderBy(dmmfModel: any, sorts: any[]) {
  if (!sorts?.length) return [{ created_at: "desc" }];
  return sorts
    .map((s: any) => {
      const field = dmmfModel.fields.find((f: any) => f.name === s.field);
      if (!field || field.kind !== "scalar") return null;
      return { [s.field]: s.direction };
    })
    .filter(Boolean);
}

// export async function POST(req: NextRequest, { params }: { params: { windowId: string; id?: string } }) {
//   const { windowId, id } = params;

//   if (!windowId) {
//     return NextResponse.json({ success: false, error: "windowId parameter is missing" }, { status: 400 });
//   }

//   try {
//     const modelName = windowId.toLowerCase();

//     // Find Prisma model from DMMF
//     const dmmfModel = Prisma.dmmf.datamodel.models.find(
//       (m) => m.name.toLowerCase() === modelName || m.dbName?.toLowerCase() === modelName
//     );

//     if (!dmmfModel) {
//       return NextResponse.json({ success: false, error: `Model ${windowId} not found` }, { status: 400 });
//     }

//     const Model = prisma[dmmfModel.name as keyof typeof prisma] as any;
//     if (!Model) {
//       return NextResponse.json({ success: false, error: `Model ${windowId} not found in Prisma client` }, { status: 400 });
//     }

//     // Parse body safely
//     let body: any = {};
//     try {
//       body = await req.json();
//     } catch {}

//     console.log("body===>", body);

//     // 🔹 Multi-header logic
//     if (body.type === "multi") {
//       const { recordId, lineTable, parentKey, headerData, linesData } = body;
//       if (!headerData) return NextResponse.json({ success: false, error: "headerData required" }, { status: 400 });

//       // Convert only date fields for header
//       convertDateFieldsToISO(headerData, dmmfModel);

//       let headerRecord;
//       let headerId = recordId;

//       await prisma.$transaction(async (tx) => {
//         const txHeader = tx[windowId as keyof typeof tx] as any;

//         if (headerId && headerId !== "new") {
//           headerRecord = await txHeader.update({ where: { id: headerId }, data: headerData });
//         } else {
//           headerRecord = await txHeader.create({ data: headerData });
//           headerId = headerRecord.id;
//         }

//         if (lineTable && parentKey && Array.isArray(linesData)) {
//           const lineDmmf = Prisma.dmmf.datamodel.models.find((m) => m.name.toLowerCase() === lineTable.toLowerCase());
//           const txLine = tx[lineTable as keyof typeof tx] as any;

//           for (const line of linesData) {
//             convertDateFieldsToISO(line, lineDmmf);
//             const lineData = { ...line, [parentKey]: headerId };

//             if (line.id && line.id !== "new") {
//               await txLine.update({ where: { id: line.id }, data: lineData });
//             } else {
//               const existingLine = await txLine.findFirst({
//                 where: { [parentKey]: headerId, item: line.item },
//               });

//               if (existingLine) {
//                 await txLine.update({ where: { id: existingLine.id }, data: lineData });
//               } else {
//                 await txLine.create({ data: lineData });
//               }
//             }
//           }
//         }
//       });

//       return NextResponse.json({ success: true, header: headerRecord });
//     }

//     // 🔹 Single record create/update logic
//     if (body.data) {
//       const recordData = body.data;
//       convertDateFieldsToISO(recordData, dmmfModel);

//       let record;
//       if (id && id !== "new" && id !== "undefined") {
//         // Update existing record
//         record = await Model.update({
//           where: { id },
//           data: recordData,
//         });
//       } else {
//         // Create new record
//         record = await Model.create({
//           data: recordData,
//         });
//       }

//       return NextResponse.json({ success: true, data: record });
//     }

//     console.log("Body after multi part=============", body);

//     // 🔹 Filters, Search & Sorts
//     const { parentKeyField, parentKeyValue, filters, sorts, search } = body || {};
//     const url = new URL(req.url);
//     const includeParam = url.searchParams.get("include");

//     let includeRelations: string[] = includeParam ? includeParam.split(",").map((r) => r.trim()) : [];

//     if (!includeParam) {
//       includeRelations = dmmfModel.fields
//         .filter((f) => f.relationName && f.relationFromFields?.length && !f.isList)
//         .map((f) => f.name);
//     }

//     const validRelations = dmmfModel.fields.filter((f) => f.relationName).map((f) => f.name);
//     includeRelations = includeRelations.filter((rel) => validRelations.includes(rel));
//     includeRelations = includeRelations.filter(
//       (rel) => !(excludedRelationsByModel[dmmfModel.name.toLowerCase()] || []).includes(rel)
//     );

//     const include = includeRelations.reduce((acc, rel) => {
//       const field = dmmfModel.fields.find((f) => f.name === rel);
//       if (!field?.relationName) return acc;

//       const relatedModel = Prisma.dmmf.datamodel.models.find((m) => m.name === field.type);
//       if (!relatedModel) return acc;

//       const displayField =
//         ["name", "username", "title", "displayName"].find((f) =>
//           relatedModel.fields.some((rf) => rf.name === f && rf.kind === "scalar")
//         ) || "id";

//       acc[rel] = { select: { id: true, [displayField]: true } };
//       return acc;
//     }, {} as Record<string, any>);

//     // 🔹 Build dynamic where + orderBy
//     const where = buildPrismaWhere(dmmfModel, filters, search);
//     const orderBy = buildPrismaOrderBy(dmmfModel, sorts);

//     if (parentKeyField && parentKeyValue) {
//       where[parentKeyField] = parentKeyValue;
//     }

//     let data;
//     if (id && id !== "undefined") {
//       data = await Model.findUnique({ where: { id }, ...(includeRelations.length ? { include } : {}) });
//       if (!data) return NextResponse.json({ success: false, error: `Record ${id} not found` }, { status: 404 });
//     } else {
//       data = await Model.findMany({ where, orderBy, ...(includeRelations.length ? { include } : {}) });
//     }

//     return NextResponse.json({ success: true, data });
//   } catch (err) {
//     console.error(`❌ Error in POST /api/windows/${windowId}/records:`, err);
//     return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
//   }
// }


export async function POST(req: NextRequest, { params }: { params: { windowId: string; id?: string } }) {
  const { windowId, id } = params;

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

    // Parse body safely
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 });
    }

    console.log("body===>", body);

    // 🔹 Multi-header logic (unchanged)
    if (body.type === "multi") {
      const { recordId, lineTable, parentKey, headerData, linesData } = body;
      if (!headerData) return NextResponse.json({ success: false, error: "headerData required" }, { status: 400 });

      convertDateFieldsToISO(headerData, dmmfModel);

      let headerRecord;
      let headerId = recordId;

      await prisma.$transaction(async (tx) => {
        const txHeader = tx[windowId as keyof typeof tx] as any;

        if (headerId && headerId !== "new") {
          headerRecord = await txHeader.update({ where: { id: headerId }, data: headerData });
        } else {
          headerRecord = await txHeader.create({ data: headerData });
          headerId = headerRecord.id;
        }

        if (lineTable && parentKey && Array.isArray(linesData)) {
          const lineDmmf = Prisma.dmmf.datamodel.models.find((m) => m.name.toLowerCase() === lineTable.toLowerCase());
          const txLine = tx[lineTable as keyof typeof tx] as any;

          for (const line of linesData) {
            convertDateFieldsToISO(line, lineDmmf);
            const lineData = { ...line, [parentKey]: headerId };

            if (line.id && line.id !== "new") {
              await txLine.update({ where: { id: line.id }, data: lineData });
            } else {
              const existingLine = await txLine.findFirst({
                where: { [parentKey]: headerId, item: line.item },
              });

              if (existingLine) {
                await txLine.update({ where: { id: existingLine.id }, data: lineData });
              } else {
                await txLine.create({ data: lineData });
              }
            }
          }
        }
      });

      return NextResponse.json({ success: true, header: headerRecord });
    }

    // 🔹 Single record or array of records create/update logic
    if (body.data) {
      const records = Array.isArray(body.data) ? body.data : [body.data]; // Normalize to array
      const results: any[] = [];

      await prisma.$transaction(async (tx) => {
        const txModel = tx[dmmfModel.name as keyof typeof tx] as any;

        for (const recordData of records) {
          if (!recordData || typeof recordData !== "object") {
            throw new Error("Invalid record data");
          }

          convertDateFieldsToISO(recordData, dmmfModel);

          let record;
          if (recordData.id && recordData.id !== "new" && recordData.id !== "undefined") {
            // Update existing record
            record = await txModel.update({
              where: { id: recordData.id },
              data: recordData,
            });
          } else {
            // Create new record
            record = await txModel.create({
              data: recordData,
            });
          }
          results.push(record);
        }
      });

      return NextResponse.json({
        success: true,
        data: Array.isArray(body.data) ? results : results[0], // Return array or single record based on input
      });
    }

    // 🔹 Filters, Search & Sorts (unchanged)
    const { parentKeyField, parentKeyValue, filters, sorts, search } = body || {};
    const url = new URL(req.url);
    const includeParam = url.searchParams.get("include");

    let includeRelations: string[] = includeParam ? includeParam.split(",").map((r) => r.trim()) : [];

    if (!includeParam) {
      includeRelations = dmmfModel.fields
        .filter((f) => f.relationName && f.relationFromFields?.length && !f.isList)
        .map((f) => f.name);
    }

    const validRelations = dmmfModel.fields.filter((f) => f.relationName).map((f) => f.name);
    includeRelations = includeRelations.filter((rel) => validRelations.includes(rel));
    includeRelations = includeRelations.filter(
      (rel) => !(excludedRelationsByModel[dmmfModel.name.toLowerCase()] || []).includes(rel)
    );

    const include = includeRelations.reduce((acc, rel) => {
      const field = dmmfModel.fields.find((f) => f.name === rel);
      if (!field?.relationName) return acc;

      const relatedModel = Prisma.dmmf.datamodel.models.find((m) => m.name === field.type);
      if (!relatedModel) return acc;

      const displayField =
        ["name", "username", "title", "displayName"].find((f) =>
          relatedModel.fields.some((rf) => rf.name === f && rf.kind === "scalar")
        ) || "id";

      acc[rel] = { select: { id: true, [displayField]: true } };
      return acc;
    }, {} as Record<string, any>);

    const where = buildPrismaWhere(dmmfModel, filters, search);
    const orderBy = buildPrismaOrderBy(dmmfModel, sorts);

    if (parentKeyField && parentKeyValue) {
      where[parentKeyField] = parentKeyValue;
    }

    let data;
    if (id && id !== "undefined") {
      data = await Model.findUnique({ where: { id }, ...(includeRelations.length ? { include } : {}) });
      if (!data) return NextResponse.json({ success: false, error: `Record ${id} not found` }, { status: 404 });
    } else {
      data = await Model.findMany({ where, orderBy, ...(includeRelations.length ? { include } : {}) });
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error(`❌ Error in POST /api/windows/${windowId}/records:`, err);
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}