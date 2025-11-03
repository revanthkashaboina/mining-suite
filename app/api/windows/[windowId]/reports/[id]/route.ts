import { NextRequest, NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";
import { Pool } from "pg";

const prisma = new PrismaClient();

// Validate report_def JSON structure
function validateReportDef(reportDef: any): string[] {
  const errors: string[] = [];

  if (!reportDef) {
    errors.push("report_def is required");
    return errors;
  }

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

// Convert DateTime fields to ISO format
function convertDateFieldsToISO(obj: Record<string, any>) {
  if (!obj) return;
  Object.keys(obj).forEach((key) => {
    if (key === "report_def" && obj[key]) {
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

// Validate and sanitize filter parameters
function prepareQueryParameters(filtersConfiguration: any[], queryParams: URLSearchParams): [Record<string, any>, string[]] {
  const params: Record<string, any> = {};
  const errors: string[] = [];

  filtersConfiguration.forEach((filter) => {
    if (filter.mandatory === "Y" && !queryParams.get(filter.columnName)) {
      errors.push(`Missing mandatory filter: ${filter.displayName} (${filter.columnName})`);
    }

    if (filter.columnName && queryParams.get(filter.columnName)) {
      const value = queryParams.get(filter.columnName);
      if (filter.type === "MultiSelector") {
        // Handle MultiSelector as an array of values
        params[filter.columnName] = value?.split(",") || [];
      } else if (filter.type === "DateRange") {
        // Handle DateRange (expects DateRange_DateFrom and DateRange_DateTo)
        const dateFrom = queryParams.get(`${filter.columnName}_DateFrom`);
        const dateTo = queryParams.get(`${filter.columnName}_DateTo`);
        if (filter.mandatory === "Y" && (!dateFrom || !dateTo)) {
          errors.push(`Missing mandatory DateRange fields: ${filter.columnName}_DateFrom or ${filter.columnName}_DateTo`);
        }
        try {
          params[`${filter.columnName}_DateFrom`] = dateFrom ? new Date(dateFrom).toISOString().split('T')[0] : null; // Use date only
          params[`${filter.columnName}_DateTo`] = dateTo ? new Date(dateTo).toISOString().split('T')[0] : null;
        } catch (e) {
          errors.push(`Invalid date format for ${filter.columnName}_DateFrom or ${filter.columnName}_DateTo`);
        }
      } else {
        params[filter.columnName] = value;
      }
    }
  });

  return [params, errors];
}



function replaceQueryParameters(query: string, params: Record<string, any>): [string, any[]] {
  let modifiedQuery = query;
  const queryParams: any[] = [];
  let paramIndex = 1;

  Object.keys(params).forEach((key) => {
    const placeholder = `$P{${key}}`;
    if (modifiedQuery.includes(placeholder)) {
      if (Array.isArray(params[key])) {
        // Convert JS array to PostgreSQL array literal
        // Assumes UUIDs or strings
        const pgArray = params[key];
        modifiedQuery = modifiedQuery.replace(placeholder, `ANY($${paramIndex}::uuid[])`);
        queryParams.push(pgArray);
        paramIndex++;
      } else {
        modifiedQuery = modifiedQuery.replace(placeholder, `$${paramIndex}`);
        queryParams.push(params[key]);
        paramIndex++;
      }
    }
  });

  return [modifiedQuery, queryParams];
}


export async function GET(req: NextRequest, { params }: { params: { windowId: string; id: string } }) {
  const { windowId, id } = params;
//   console.log("windowId====================", windowId);
//   console.log("id==========================", id);

  if (windowId.toLowerCase() !== "report_schema") {
    return NextResponse.json({ success: false, error: "Invalid windowId. Expected 'report_schema'" }, { status: 400 });
  }

  if (!id) {
    return NextResponse.json({ success: false, error: "ID is required" }, { status: 400 });
  }

  try {
    const record = await prisma.report_schema.findUnique({
      where: { id },
    });

    if (!record) {
      return NextResponse.json({ success: false, error: `Record with ID ${id} not found` }, { status: 404 });
    }

    // Parse report_def
    const reportDef = typeof record.report_def === "string" ? JSON.parse(record.report_def) : record.report_def;

    // Validate report_def structure
    const reportDefErrors = validateReportDef(reportDef);
    if (reportDefErrors.length > 0) {
      return NextResponse.json({ success: false, error: reportDefErrors.join(", ") }, { status: 400 });
    }

    // Get queryId from query parameters
    const queryId = req.nextUrl.searchParams.get("queryId");
    if (!queryId) {
      // Return the full report schema if no queryId is provided
      const processedRecord = {
        ...record,
        report_def: reportDef,
      };
      return NextResponse.json({ success: true, data: processedRecord });
    }

    // Find the query configuration with the matching queryId
    const queryConfig = reportDef.queryConfiguration.find((q: any) => q.id === queryId);
    if (!queryConfig) {
      return NextResponse.json({ success: false, error: `Query with ID ${queryId} not found in report_def` }, { status: 404 });
    }

    // Prepare filter parameters
    const [params, paramErrors] = prepareQueryParameters(reportDef.filtersConfiguration, req.nextUrl.searchParams);
    if (paramErrors.length > 0) {
      return NextResponse.json({ success: false, error: paramErrors.join(", ") }, { status: 400 });
    }

    // Replace parameters in the SQL query
    const [modifiedQuery, queryParams] = replaceQueryParameters(queryConfig.query, params);

    // Execute the query using pg
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const { rows } = await pool.query(modifiedQuery, queryParams);
    await pool.end();

    // Format results based on outputFields
    const formattedResults = rows.map((row:any) => {
      const formattedRow: Record<string, any> = {};
      queryConfig.outputFields
        .filter((field: any) => field.isactive === "Y")
        .forEach((field: any) => {
          if (row[field.fieldName] !== undefined) {
            formattedRow[field.fieldName] = row[field.fieldName];
          }
        });
      return formattedRow;
    });

    return NextResponse.json({ success: true, data: formattedResults });
  } catch (error) {
    console.error(`Error in GET /api/windows/${windowId}/reports/${id}:`, error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}


// import { NextRequest, NextResponse } from "next/server";
// import { PrismaClient, Prisma } from "@prisma/client";
// import { Pool } from "pg";

// const prisma = new PrismaClient();

// // Validate report_def JSON structure
// function validateReportDef(reportDef: any): string[] {
//   const errors: string[] = [];

//   if (!reportDef) {
//     errors.push("report_def is required");
//     return errors;
//   }

//   if (typeof reportDef !== "object") {
//     errors.push("report_def must be a valid JSON object");
//   } else {
//     if (!reportDef.id) errors.push("report_def.id is required");
//     if (!reportDef.reportName) errors.push("report_def.reportName is required");
//     if (!reportDef.type) errors.push("report_def.type is required");
//     if (!Array.isArray(reportDef.filtersConfiguration))
//       errors.push("report_def.filtersConfiguration must be an array");
//     if (!Array.isArray(reportDef.queryConfiguration))
//       errors.push("report_def.queryConfiguration must be an array");
//     if (!reportDef.displayConfiguration)
//       errors.push("report_def.displayConfiguration is required");
//   }

//   return errors;
// }

// // Convert DateTime fields to ISO format
// function convertDateFieldsToISO(obj: Record<string, any>) {
//   if (!obj) return;
//   Object.keys(obj).forEach((key) => {
//     if (key === "report_def" && obj[key]) {
//       const reportDef =
//         typeof obj[key] === "string" ? JSON.parse(obj[key]) : obj[key];
//       reportDef.queryConfiguration?.forEach((query: any) => {
//         query.outputFields?.forEach((field: any) => {
//           if (field.type === "Date" && field.value) {
//             field.value = new Date(field.value).toISOString();
//           }
//         });
//       });
//       obj[key] = reportDef;
//     }
//   });
// }

// // Validate and sanitize filter parameters
// function prepareQueryParameters(
//   filtersConfiguration: any[],
//   queryParams: URLSearchParams,
//   bodyFilters: Record<string, any> = {}
// ): [Record<string, any>, string[]] {
//   const params: Record<string, any> = {};
//   const errors: string[] = [];

//   filtersConfiguration.forEach((filter) => {
//     const bodyValue = bodyFilters?.[filter.columnName];
//     const queryValue = queryParams.get(filter.columnName);

//     const value = bodyValue ?? queryValue;

//     if (filter.mandatory === "Y" && !value) {
//       errors.push(
//         `Missing mandatory filter: ${filter.displayName} (${filter.columnName})`
//       );
//     }

//     if (value !== undefined && value !== null) {
//       if (filter.type === "MultiSelector") {
//         params[filter.columnName] = Array.isArray(value)
//           ? value
//           : value.split(",");
//       } else if (filter.type === "DateRange") {
//         const dateFrom =
//           bodyFilters?.[`${filter.columnName}_DateFrom`] ??
//           queryParams.get(`${filter.columnName}_DateFrom`);
//         const dateTo =
//           bodyFilters?.[`${filter.columnName}_DateTo`] ??
//           queryParams.get(`${filter.columnName}_DateTo`);

//         if (filter.mandatory === "Y" && (!dateFrom || !dateTo)) {
//           errors.push(
//             `Missing mandatory DateRange fields: ${filter.columnName}_DateFrom or ${filter.columnName}_DateTo`
//           );
//         }
//         try {
//           params[`${filter.columnName}_DateFrom`] = dateFrom
//             ? new Date(dateFrom).toISOString().split("T")[0]
//             : null;
//           params[`${filter.columnName}_DateTo`] = dateTo
//             ? new Date(dateTo).toISOString().split("T")[0]
//             : null;
//         } catch (e) {
//           errors.push(
//             `Invalid date format for ${filter.columnName}_DateFrom or ${filter.columnName}_DateTo`
//           );
//         }
//       } else {
//         params[filter.columnName] = value;
//       }
//     }
//   });

//   return [params, errors];
// }

// function replaceQueryParameters(
//   query: string,
//   params: Record<string, any>
// ): [string, any[]] {
//   let modifiedQuery = query;
//   const queryParams: any[] = [];
//   let paramIndex = 1;

//   // Replace dynamic table name if ${tableName} placeholder exists
//   if (params.tableName) {
//     const tableName = params.tableName;
//     if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
//       throw new Error("Invalid table name");
//     }
//     modifiedQuery = modifiedQuery.replace(/\$\{tableName\}/g, tableName);
//   }

//   Object.keys(params).forEach((key) => {
//     // Skip tableName replacement here (already handled)
//     if (key === "tableName") return;

//     const placeholder = `$P{${key}}`;
//     if (modifiedQuery.includes(placeholder)) {
//       if (Array.isArray(params[key])) {
//         const pgArray = params[key];
//         modifiedQuery = modifiedQuery.replace(
//           placeholder,
//           `ANY($${paramIndex}::uuid[])`
//         );
//         queryParams.push(pgArray);
//         paramIndex++;
//       } else {
//         modifiedQuery = modifiedQuery.replace(placeholder, `$${paramIndex}`);
//         queryParams.push(params[key]);
//         paramIndex++;
//       }
//     }
//   });

//   return [modifiedQuery, queryParams];
// }

// export async function POST(
//   req: NextRequest,
//   { params }: { params: { windowId: string; id: string } }
// ) {
//   const { windowId, id } = params;

//   if (windowId.toLowerCase() !== "report_schema") {
//     return NextResponse.json(
//       { success: false, error: "Invalid windowId. Expected 'report_schema'" },
//       { status: 400 }
//     );
//   }

//   if (!id) {
//     return NextResponse.json(
//       { success: false, error: "ID is required" },
//       { status: 400 }
//     );
//   }

//   try {
//     const record = await prisma.report_schema.findUnique({
//       where: { id },
//     });

//     if (!record) {
//       return NextResponse.json(
//         { success: false, error: `Record with ID ${id} not found` },
//         { status: 404 }
//       );
//     }

//     const reportDef =
//       typeof record.report_def === "string"
//         ? JSON.parse(record.report_def)
//         : record.report_def;

//     const reportDefErrors = validateReportDef(reportDef);
//     if (reportDefErrors.length > 0) {
//       return NextResponse.json(
//         { success: false, error: reportDefErrors.join(", ") },
//         { status: 400 }
//       );
//     }

//     // ✅ Get queryId from query params
//     const queryId = req.nextUrl.searchParams.get("queryId");
//     if (!queryId) {
//       const processedRecord = {
//         ...record,
//         report_def: reportDef,
//       };
//       return NextResponse.json({ success: true, data: processedRecord });
//     }

//     // ✅ Extract filters from POST body
//     const body = await req.json();
//     const bodyFilters = body?.filter || {};

//     // console.log("body=======================", body);
//     console.log("bodyFilters=================", bodyFilters);

//     const queryConfig = reportDef.queryConfiguration.find(
//       (q: any) => q.id === queryId
//     );
//     if (!queryConfig) {
//       return NextResponse.json(
//         {
//           success: false,
//           error: `Query with ID ${queryId} not found in report_def`,
//         },
//         { status: 404 }
//       );
//     }

//     console.log("queryConfig====================", queryConfig);

//     // ✅ Prepare filters from both URL and body
//     const [paramsMap, paramErrors] = prepareQueryParameters(
//       reportDef.filtersConfiguration,
//       req.nextUrl.searchParams,
//       bodyFilters
//     );

//     if (paramErrors.length > 0) {
//       return NextResponse.json(
//         { success: false, error: paramErrors.join(", ") },
//         { status: 400 }
//       );
//     }

//     // ✅ Replace placeholders with actual values
//     const [modifiedQuery, queryParams] = replaceQueryParameters(
//       queryConfig.query,
//       paramsMap
//     );

//     // ✅ Execute final query
//     const pool = new Pool({ connectionString: process.env.DATABASE_URL });
//     const { rows } = await pool.query(modifiedQuery, queryParams);
//     await pool.end();

//     // ✅ Format output
//     const formattedResults = rows.map((row: any) => {
//       const formattedRow: Record<string, any> = {};
//       queryConfig.outputFields
//         .filter((field: any) => field.isactive === "Y")
//         .forEach((field: any) => {
//           if (row[field.fieldName] !== undefined) {
//             formattedRow[field.fieldName] = row[field.fieldName];
//           }
//         });
//       return formattedRow;
//     });

//     return NextResponse.json({ success: true, data: formattedResults });
//   } catch (error) {
//     console.error(
//       `Error in POST /api/windows/${windowId}/reports/${id}:`,
//       error
//     );
//     return NextResponse.json(
//       { success: false, error: (error as Error).message },
//       { status: 500 }
//     );
//   } finally {
//     await prisma.$disconnect();
//   }
// }



// import { NextRequest, NextResponse } from "next/server";
// import { PrismaClient, Prisma } from "@prisma/client";
// import { Pool } from "pg";

// const prisma = new PrismaClient();

// // Validate report_def JSON structure
// function validateReportDef(reportDef: any): string[] {
//   const errors: string[] = [];

//   if (!reportDef) {
//     errors.push("report_def is required");
//     return errors;
//   }

//   if (typeof reportDef !== "object") {
//     errors.push("report_def must be a valid JSON object");
//   } else {
//     if (!reportDef.id) errors.push("report_def.id is required");
//     if (!reportDef.reportName) errors.push("report_def.reportName is required");
//     if (!reportDef.type) errors.push("report_def.type is required");
//     if (!Array.isArray(reportDef.filtersConfiguration))
//       errors.push("report_def.filtersConfiguration must be an array");
//     if (!Array.isArray(reportDef.queryConfiguration))
//       errors.push("report_def.queryConfiguration must be an array");
//     if (!reportDef.displayConfiguration)
//       errors.push("report_def.displayConfiguration is required");
//   }

//   return errors;
// }

// // Convert DateTime fields to ISO format
// function convertDateFieldsToISO(obj: Record<string, any>) {
//   if (!obj) return;
//   Object.keys(obj).forEach((key) => {
//     if (key === "report_def" && obj[key]) {
//       const reportDef =
//         typeof obj[key] === "string" ? JSON.parse(obj[key]) : obj[key];
//       reportDef.queryConfiguration?.forEach((query: any) => {
//         query.outputFields?.forEach((field: any) => {
//           if (field.type === "Date" && field.value) {
//             field.value = new Date(field.value).toISOString();
//           }
//         });
//       });
//       obj[key] = reportDef;
//     }
//   });
// }

// // Prepare filter parameters from query params and body
// function prepareQueryParameters(
//   filtersConfiguration: any[],
//   queryParams: URLSearchParams,
//   bodyFilters: Record<string, any> = {}
// ): [Record<string, any>, string[]] {
//   const params: Record<string, any> = {};
//   const errors: string[] = [];

//   filtersConfiguration.forEach((filter) => {
//     const bodyValue = bodyFilters?.[filter.columnName];
//     const queryValue = queryParams.get(filter.columnName);
//     const value = bodyValue ?? queryValue;

//     if (filter.mandatory === "Y" && !value && value !== null) {
//       errors.push(
//         `Missing mandatory filter: ${filter.displayName} (${filter.columnName})`
//       );
//     }

//     if (value !== undefined && value !== null) {
//       if (filter.type === "MultiSelector") {
//         const values = Array.isArray(value) ? value : value.split(",");
//         // Validate UUIDs for MultiSelector if type is UUID
//         if (filter.dbType === "uuid" || filter.columnName === "id") {
//           values.forEach((v: string) => {
//             if (
//               typeof v === "string" &&
//               !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
//             ) {
//               errors.push(`Invalid UUID format for ${filter.columnName}: ${v}`);
//             }
//           });
//         }
//         params[filter.columnName] = values;
//       } else if (filter.type === "DateRange") {
//         const dateFrom =
//           bodyFilters?.[`${filter.columnName}_DateFrom`] ??
//           queryParams.get(`${filter.columnName}_DateFrom`);
//         const dateTo =
//           bodyFilters?.[`${filter.columnName}_DateTo`] ??
//           queryParams.get(`${filter.columnName}_DateTo`);

//         if (filter.mandatory === "Y" && (!dateFrom || !dateTo)) {
//           errors.push(
//             `Missing mandatory DateRange fields: ${filter.columnName}_DateFrom or ${filter.columnName}_DateTo`
//           );
//         }
//         try {
//           params[`${filter.columnName}_DateFrom`] = dateFrom
//             ? new Date(dateFrom).toISOString().split("T")[0]
//             : null;
//           params[`${filter.columnName}_DateTo`] = dateTo
//             ? new Date(dateTo).toISOString().split("T")[0]
//             : null;
//         } catch (e) {
//           errors.push(
//             `Invalid date format for ${filter.columnName}_DateFrom or ${filter.columnName}_DateTo`
//           );
//         }
//       } else if (filter.type === "UUID" || filter.dbType === "uuid") {
//         if (
//           typeof value === "string" &&
//           !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
//         ) {
//           errors.push(`Invalid UUID format for ${filter.columnName}`);
//         } else {
//           params[filter.columnName] = value;
//         }
//       } else {
//         params[filter.columnName] = value;
//       }
//     } else if (filter.type === "NULL") {
//       params[filter.columnName] = null; // Explicitly set null for NULL type filters
//     }
//   });

//   console.log("Prepared paramsMap:", params);

//   return [params, errors];
// }

// // Replace query placeholders with parameters using DMMF for type safety
// function replaceQueryParameters(
//   query: string,
//   params: Record<string, any>,
//   tableName: string,
//   filtersConfiguration: any[]
// ): [string, any[]] {
//   let modifiedQuery = query;
//   const queryParams: any[] = [];
//   let paramIndex = 1;

//   // Get DMMF model for the table
//   const dmmfModel = Prisma.dmmf.datamodel.models.find(
//     (m) => m.dbName?.toLowerCase() === tableName.toLowerCase() || m.name.toLowerCase() === tableName.toLowerCase()
//   );
//   if (!dmmfModel) {
//     throw new Error(`Model for table ${tableName} not found in Prisma schema`);
//   }

//   // Replace dynamic table name
//   if (params.tableName) {
//     const tableName = params.tableName;
//     if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
//       throw new Error("Invalid table name");
//     }
//     modifiedQuery = modifiedQuery.replace(/\$\{tableName\}/g, tableName);
//   }

//   // Replace $P{param} placeholders
//   const placeholderRegex = /\$P\{(\w+)\}/g;
//   modifiedQuery = modifiedQuery.replace(placeholderRegex, (_, key) => {
//     if (!(key in params)) {
//       queryParams.push(null);
//       return `$${paramIndex++}`;
//     }

//     const value = params[key];
//     const filter = filtersConfiguration.find((f) => f.columnName === key);
//     const field = dmmfModel.fields.find((f) => f.name === key);

//     if (value === null) {
//       queryParams.push(null);
//       return `$${paramIndex++}`;
//     }

//     if (Array.isArray(value)) {
//       queryParams.push(value);
//       if ((filter?.dbType === "uuid" || field?.type === "String" && field?.isId)) {
//         return `$${paramIndex++}::uuid[]`;
//       }
//       return `$${paramIndex++}`;
//     } else {
//       queryParams.push(value);
//       if ((filter?.dbType === "uuid" || (field?.type === "String" && field?.isId)) &&
//           typeof value === "string" &&
//           /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
//         return `$${paramIndex++}::uuid`;
//       } else if (field?.type === "DateTime") {
//         return `$${paramIndex++}::date`;
//       }
//       return `$${paramIndex++}`;
//     }
//   });

//   console.log("Modified Query:", modifiedQuery);
//   console.log("Query Params:", queryParams);

//   return [modifiedQuery, queryParams];
// }

// // POST API
// export async function POST(
//   req: NextRequest,
//   { params }: { params: { windowId: string; id: string } }
// ) {
//   const { windowId, id } = params;

//   if (windowId.toLowerCase() !== "report_schema") {
//     return NextResponse.json(
//       { success: false, error: "Invalid windowId. Expected 'report_schema'" },
//       { status: 400 }
//     );
//   }

//   if (!id) {
//     return NextResponse.json(
//       { success: false, error: "ID is required" },
//       { status: 400 }
//     );
//   }

//   try {
//     const record = await prisma.report_schema.findUnique({ where: { id } });
//     if (!record) {
//       return NextResponse.json(
//         { success: false, error: `Record with ID ${id} not found` },
//         { status: 404 }
//       );
//     }

//     const reportDef =
//       typeof record.report_def === "string"
//         ? JSON.parse(record.report_def)
//         : record.report_def;

//     const reportDefErrors = validateReportDef(reportDef);
//     if (reportDefErrors.length > 0) {
//       return NextResponse.json(
//         { success: false, error: reportDefErrors.join(", ") },
//         { status: 400 }
//       );
//     }

//     const queryId = req.nextUrl.searchParams.get("queryId");
//     if (!queryId) {
//       return NextResponse.json({
//         success: true,
//         data: { ...record, report_def: reportDef },
//       });
//     }

//     const body = await req.json();
//     const bodyFilters = body?.filter || {};

//     const queryConfig = reportDef.queryConfiguration.find(
//       (q: any) => q.id === queryId
//     );
//     if (!queryConfig) {
//       return NextResponse.json(
//         {
//           success: false,
//           error: `Query with ID ${queryId} not found in report_def`,
//         },
//         { status: 404 }
//       );
//     }

//     const [paramsMap, paramErrors] = prepareQueryParameters(
//       reportDef.filtersConfiguration,
//       req.nextUrl.searchParams,
//       bodyFilters
//     );
//     if (paramErrors.length > 0) {
//       return NextResponse.json(
//         { success: false, error: paramErrors.join(", ") },
//         { status: 400 }
//       );
//     }

//     if (bodyFilters.tableName) {
//       paramsMap.tableName = bodyFilters.tableName;
//     }

//     const [modifiedQuery, queryParams] = replaceQueryParameters(
//       queryConfig.query,
//       paramsMap,
//       bodyFilters.tableName || "locations",
//       reportDef.filtersConfiguration
//     );

//     const pool = new Pool({ connectionString: process.env.DATABASE_URL });
//     const { rows } = await pool.query(modifiedQuery, queryParams);
//     await pool.end();

//     const formattedResults = rows.map((row: any) => {
//       const formattedRow: Record<string, any> = {};
//       queryConfig.outputFields
//         .filter((field: any) => field.isactive === "Y")
//         .forEach((field: any) => {
//           if (row[field.fieldName] !== undefined) {
//             formattedRow[field.fieldName] = row[field.fieldName];
//           }
//         });
//       return formattedRow;
//     });

//     return NextResponse.json({ success: true, data: formattedResults });
//   } catch (error) {
//     console.error(
//       `Error in POST /api/windows/${windowId}/reports/${id}:`,
//       error
//     );
//     return NextResponse.json(
//       { success: false, error: (error as Error).message },
//       { status: 500 }
//     );
//   } finally {
//     await prisma.$disconnect();
//   }
// }




// import { NextRequest, NextResponse } from "next/server";
// import { PrismaClient, Prisma } from "@prisma/client";
// import { Pool } from "pg";

// const prisma = new PrismaClient();

// // Validate report_def JSON structure
// function validateReportDef(reportDef: any): string[] {
//   const errors: string[] = [];

//   if (!reportDef) {
//     errors.push("report_def is required");
//     return errors;
//   }

//   if (typeof reportDef !== "object") {
//     errors.push("report_def must be a valid JSON object");
//   } else {
//     if (!reportDef.id) errors.push("report_def.id is required");
//     if (!reportDef.reportName) errors.push("report_def.reportName is required");
//     if (!reportDef.type) errors.push("report_def.type is required");
//     if (!Array.isArray(reportDef.filtersConfiguration))
//       errors.push("report_def.filtersConfiguration must be an array");
//     if (!Array.isArray(reportDef.queryConfiguration))
//       errors.push("report_def.queryConfiguration must be an array");
//     if (!reportDef.displayConfiguration)
//       errors.push("report_def.displayConfiguration is required");
//   }

//   return errors;
// }

// // Convert DateTime fields to ISO format
// function convertDateFieldsToISO(obj: Record<string, any>) {
//   if (!obj) return;
//   Object.keys(obj).forEach((key) => {
//     if (key === "report_def" && obj[key]) {
//       const reportDef =
//         typeof obj[key] === "string" ? JSON.parse(obj[key]) : obj[key];
//       reportDef.queryConfiguration?.forEach((query: any) => {
//         query.outputFields?.forEach((field: any) => {
//           if (field.type === "Date" && field.value) {
//             field.value = new Date(field.value).toISOString();
//           }
//         });
//       });
//       obj[key] = reportDef;
//     }
//   });
// }

// // Prepare filter parameters from query params and body
// // function prepareQueryParameters(
// //   filtersConfiguration: any[],
// //   queryParams: URLSearchParams,
// //   bodyFilters: Record<string, any> = {}
// // ): [Record<string, any>, string[]] {
// //   const params: Record<string, any> = {};
// //   const errors: string[] = [];

// //   console.log("Raw bodyFilters:", JSON.stringify(bodyFilters, null, 2)); // Enhanced debug

// //   filtersConfiguration.forEach((filter) => {
// //     const bodyValue = bodyFilters?.[filter.columnName];
// //     const queryValue = queryParams.get(filter.columnName);
// //     const value = bodyValue ?? queryValue;

// //     console.log(
// //       `Processing filter: ${filter.columnName}, bodyValue: ${JSON.stringify(
// //         bodyValue
// //       )}, queryValue: ${JSON.stringify(queryValue)}`
// //     );

// //     if (filter.mandatory === "Y" && !value && value !== null) {
// //       errors.push(
// //         `Missing mandatory filter: ${filter.displayName} (${filter.columnName})`
// //       );
// //     }

// //     if (value !== undefined && value !== null) {
// //       if (filter.type === "MultiSelector") {
// //         const values = Array.isArray(value) ? value : value.split(",");
// //         if (filter.dbType === "uuid" || filter.columnName === "id") {
// //           values.forEach((v: string) => {
// //             if (
// //               typeof v === "string" &&
// //               !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
// //             ) {
// //               errors.push(`Invalid UUID format for ${filter.columnName}: ${v}`);
// //             }
// //           });
// //         }
// //         params[filter.columnName] = values;
// //       } else if (filter.type === "DateRange") {
// //         const dateFrom =
// //           bodyFilters?.[`${filter.columnName}_DateFrom`] ??
// //           queryParams.get(`${filter.columnName}_DateFrom`);
// //         const dateTo =
// //           bodyFilters?.[`${filter.columnName}_DateTo`] ??
// //           queryParams.get(`${filter.columnName}_DateTo`);

// //         console.log(
// //           `DateRange filter: ${filter.columnName}, dateFrom: ${dateFrom}, dateTo: ${dateTo}`
// //         );

// //         if (filter.mandatory === "Y" && (!dateFrom || !dateTo)) {
// //           errors.push(
// //             `Missing mandatory DateRange fields: ${filter.columnName}_DateFrom or ${filter.columnName}_DateTo`
// //           );
// //         }
// //         try {
// //           params[`${filter.columnName}_DateFrom`] = dateFrom
// //             ? new Date(dateFrom).toISOString().split("T")[0]
// //             : null;
// //           params[`${filter.columnName}_DateTo`] = dateTo
// //             ? new Date(dateTo).toISOString().split("T")[0]
// //             : null;
// //         } catch (e:any) {
// //           errors.push(
// //             `Invalid date format for ${filter.columnName}_DateFrom or ${filter.columnName}_DateTo: ${e.message}`
// //           );
// //         }
// //       } else if (filter.type === "UUID" || filter.dbType === "uuid") {
// //         if (
// //           typeof value === "string" &&
// //           !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
// //             value
// //           )
// //         ) {
// //           errors.push(`Invalid UUID format for ${filter.columnName}`);
// //         } else {
// //           params[filter.columnName] = value;
// //         }
// //       } else {
// //         params[filter.columnName] = value;
// //       }
// //     } else if (filter.type === "NULL") {
// //       params[filter.columnName] = null;
// //     }
// //   });

// //   console.log("Prepared paramsMap:", JSON.stringify(params, null, 2));

// //   return [params, errors];
// // }

// function prepareQueryParameters(
//   filtersConfiguration: any[],
//   queryParams: URLSearchParams,
//   bodyFilters: Record<string, any> = {}
// ): [Record<string, any>, string[]] {
//   const params: Record<string, any> = {};
//   const errors: string[] = [];

//   console.log("Raw bodyFilters:", JSON.stringify(bodyFilters, null, 2));

//   filtersConfiguration.forEach((filter) => {
//     console.log(`Processing filter: ${filter.columnName}, type: ${filter.type}`);

//     if (filter.type === "DateRange") {
//       const dateFromKey = `${filter.columnName}_DateFrom`;
//       const dateToKey = `${filter.columnName}_DateTo`;
//       const dateFrom = bodyFilters?.[dateFromKey] ?? queryParams.get(dateFromKey);
//       const dateTo = bodyFilters?.[dateToKey] ?? queryParams.get(dateToKey);

//       console.log(
//         `DateRange filter: ${filter.columnName}, dateFrom: ${dateFrom} (key: ${dateFromKey}), dateTo: ${dateTo} (key: ${dateToKey})`
//       );

//       if (filter.mandatory === "Y" && (!dateFrom || !dateTo)) {
//         errors.push(
//           `Missing mandatory DateRange fields: ${dateFromKey} or ${dateToKey}`
//         );
//       }
//       try {
//         params[dateFromKey] = dateFrom
//           ? new Date(dateFrom).toISOString().split("T")[0]
//           : null;
//         params[dateToKey] = dateTo
//           ? new Date(dateTo).toISOString().split("T")[0]
//           : null;
//       } catch (e:any) {
//         errors.push(
//           `Invalid date format for ${dateFromKey} or ${dateToKey}: ${e.message}`
//         );
//       }
//     } else {
//       const bodyValue = bodyFilters?.[filter.columnName];
//       const queryValue = queryParams.get(filter.columnName);
//       const value = bodyValue ?? queryValue;

//       console.log(
//         `Processing filter: ${filter.columnName}, bodyValue: ${JSON.stringify(
//           bodyValue
//         )}, queryValue: ${JSON.stringify(queryValue)}`
//       );

//       if (filter.mandatory === "Y" && !value && value !== null) {
//         errors.push(
//           `Missing mandatory filter: ${filter.displayName} (${filter.columnName})`
//         );
//       }

//       if (value !== undefined && value !== null) {
//         if (filter.type === "MultiSelector") {
//           const values = Array.isArray(value) ? value : value.split(",");
//           if (filter.dbType === "uuid" || filter.columnName === "id") {
//             values.forEach((v: string) => {
//               if (
//                 typeof v === "string" &&
//                 !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
//                   v
//                 )
//               ) {
//                 errors.push(`Invalid UUID format for ${filter.columnName}: ${v}`);
//               }
//             });
//           }
//           params[filter.columnName] = values;
//         } else if (filter.type === "UUID" || filter.dbType === "uuid") {
//           if (
//             typeof value === "string" &&
//             !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
//               value
//             )
//           ) {
//             errors.push(`Invalid UUID format for ${filter.columnName}`);
//           } else {
//             params[filter.columnName] = value;
//           }
//         } else {
//           params[filter.columnName] = value;
//         }
//       } else if (filter.type === "NULL") {
//         params[filter.columnName] = null;
//       }
//     }
//   });

//   console.log("Prepared paramsMap:", JSON.stringify(params, null, 2));

//   return [params, errors];
// }

// // Replace query placeholders with parameters using DMMF for type safety
// // function replaceQueryParameters(
// //   query: string,
// //   params: Record<string, any>,
// //   tableName: string,
// //   filtersConfiguration: any[]
// // ): [string, any[]] {
// //   let modifiedQuery = query;
// //   const queryParams: any[] = [];
// //   let paramIndex = 1;

// //   // Get DMMF model for the table
// //   const dmmfModel = Prisma.dmmf.datamodel.models.find(
// //     (m) =>
// //       m.dbName?.toLowerCase() === tableName.toLowerCase() ||
// //       m.name.toLowerCase() === tableName.toLowerCase()
// //   );
// //   if (!dmmfModel) {
// //     throw new Error(`Model for table ${tableName} not found in Prisma schema`);
// //   }

// //   // Replace dynamic table name
// //   if (params.tableName) {
// //     const tableName = params.tableName;
// //     if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
// //       throw new Error("Invalid table name");
// //     }
// //     modifiedQuery = modifiedQuery.replace(/\$\{tableName\}/g, tableName);
// //   }

// //   // Replace $P{param} placeholders
// //   const placeholderRegex = /\$P\{(\w+)\}/g;
// //   modifiedQuery = modifiedQuery.replace(placeholderRegex, (_, key) => {
// //     if (!(key in params)) {
// //       queryParams.push(null);
// //       return `$${paramIndex++}`;
// //     }

// //     const value = params[key];
// //     const filter = filtersConfiguration.find((f) => f.columnName === key);
// //     const field = dmmfModel.fields.find((f) => f.name === key);

// //     if (value === null) {
// //       queryParams.push(null);
// //       return `$${paramIndex++}`;
// //     }

// //     if (Array.isArray(value)) {
// //       queryParams.push(value);
// //       if (filter?.dbType === "uuid" || (field?.type === "String" && field?.isId)) {
// //         return `$${paramIndex++}::uuid[]`;
// //       }
// //       return `$${paramIndex++}`; // Use text[] for text columns
// //     } else {
// //       queryParams.push(value);
// //       if (
// //         (filter?.dbType === "uuid" ||
// //           (field?.type === "String" && field?.isId)) &&
// //         typeof value === "string" &&
// //         /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
// //           value
// //         )
// //       ) {
// //         return `$${paramIndex++}::uuid`;
// //       } else if (field?.type === "DateTime") {
// //         return `$${paramIndex++}::date`;
// //       }
// //       return `$${paramIndex++}`;
// //     }
// //   });

// //   console.log("Modified Query:", modifiedQuery);
// //   console.log("Query Params:", JSON.stringify(queryParams, null, 2));

// //   return [modifiedQuery, queryParams];
// // }

// function replaceQueryParameters(
//   query: string,
//   params: Record<string, any>,
//   tableName: string,
//   filtersConfiguration: any[]
// ): [string, any[]] {
//   let modifiedQuery = query;
//   const queryParams: any[] = [];
//   let paramIndex = 1;
//   const usedParams: Set<string> = new Set();

//   // Get DMMF model for the table
//   const dmmfModel = Prisma.dmmf.datamodel.models.find(
//     (m) =>
//       m.dbName?.toLowerCase() === tableName.toLowerCase() ||
//       m.name.toLowerCase() === tableName.toLowerCase()
//   );
//   if (!dmmfModel) {
//     throw new Error(`Model for table ${tableName} not found in Prisma schema`);
//   }

//   // Replace dynamic table name
//   if (params.tableName) {
//     const tableName = params.tableName;
//     if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
//       throw new Error("Invalid table name");
//     }
//     modifiedQuery = modifiedQuery.replace(/\$\{tableName\}/g, tableName);
//   }

//   // Replace $P{param} placeholders
//   const placeholderRegex = /\$P\{(\w+)\}/g;
//   modifiedQuery = modifiedQuery.replace(placeholderRegex, (_, key) => {
//     if (!(key in params)) {
//       queryParams.push(null);
//       usedParams.add(key);
//       return `$${paramIndex++}`;
//     }

//     const value = params[key];
//     const filter = filtersConfiguration.find((f) => f.columnName === key);
//     const field = dmmfModel.fields.find((f) => f.name === key);

//     if (usedParams.has(key)) {
//       // Reuse the same parameter index for duplicate keys
//       const existingIndex = Array.from(usedParams).indexOf(key) + 1;
//       if (value === null) {
//         return `$${existingIndex}`;
//       }
//       if (Array.isArray(value)) {
//         if (filter?.dbType === "uuid" || (field?.type === "String" && field?.isId)) {
//           return `$${existingIndex}::uuid[]`;
//         }
//         return `$${existingIndex}`;
//       } else {
//         if (
//           (filter?.dbType === "uuid" ||
//             (field?.type === "String" && field?.isId)) &&
//           typeof value === "string" &&
//           /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
//             value
//           )
//         ) {
//           return `$${existingIndex}::uuid`;
//         } else if (field?.type === "DateTime") {
//           return `$${existingIndex}::date`;
//         }
//         return `$${existingIndex}`;
//       }
//     }

//     queryParams.push(value);
//     usedParams.add(key);

//     if (value === null) {
//       return `$${paramIndex++}`;
//     }

//     if (Array.isArray(value)) {
//       if (filter?.dbType === "uuid" || (field?.type === "String" && field?.isId)) {
//         return `$${paramIndex++}::uuid[]`;
//       }
//       return `$${paramIndex++}`;
//     } else {
//       if (
//         (filter?.dbType === "uuid" ||
//           (field?.type === "String" && field?.isId)) &&
//         typeof value === "string" &&
//         /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
//           value
//         )
//       ) {
//         return `$${paramIndex++}::uuid`;
//       } else if (field?.type === "DateTime") {
//         return `$${paramIndex++}::date`;
//       }
//       return `$${paramIndex++}`;
//     }
//   });

//   console.log("Modified Query:", modifiedQuery);
//   console.log("Query Params:", JSON.stringify(queryParams, null, 2));

//   return [modifiedQuery, queryParams];
// }

// // POST API
// export async function POST(
//   req: NextRequest,
//   { params }: { params: { windowId: string; id: string } }
// ) {
//   const { windowId, id } = params;

//   if (windowId.toLowerCase() !== "report_schema") {
//     return NextResponse.json(
//       { success: false, error: "Invalid windowId. Expected 'report_schema'" },
//       { status: 400 }
//     );
//   }

//   if (!id) {
//     return NextResponse.json(
//       { success: false, error: "ID is required" },
//       { status: 400 }
//     );
//   }

//   try {
//     const record = await prisma.report_schema.findUnique({ where: { id } });
//     if (!record) {
//       return NextResponse.json(
//         { success: false, error: `Record with ID ${id} not found` },
//         { status: 404 }
//       );
//     }

//     const reportDef =
//       typeof record.report_def === "string"
//         ? JSON.parse(record.report_def)
//         : record.report_def;

//     const reportDefErrors = validateReportDef(reportDef);
//     if (reportDefErrors.length > 0) {
//       return NextResponse.json(
//         { success: false, error: reportDefErrors.join(", ") },
//         { status: 400 }
//       );
//     }

//     const queryId = req.nextUrl.searchParams.get("queryId");
//     if (!queryId) {
//       return NextResponse.json({
//         success: true,
//         data: { ...record, report_def: reportDef },
//       });
//     }

//     let body;
//     try {
//       body = await req.json();
//     } catch (e:any) {
//       console.error("Failed to parse request body:", e.message);
//       return NextResponse.json(
//         { success: false, error: "Invalid JSON body" },
//         { status: 400 }
//       );
//     }
//     console.log("Raw request body:", JSON.stringify(body, null, 2));
//     const bodyFilters = body?.filter || {};

//     const queryConfig = reportDef.queryConfiguration.find(
//       (q: any) => q.id === queryId
//     );
//     if (!queryConfig) {
//       return NextResponse.json(
//         {
//           success: false,
//           error: `Query with ID ${queryId} not found in report_def`,
//         },
//         { status: 404 }
//       );
//     }

//     const [paramsMap, paramErrors] = prepareQueryParameters(
//       reportDef.filtersConfiguration,
//       req.nextUrl.searchParams,
//       bodyFilters
//     );
//     if (paramErrors.length > 0) {
//       return NextResponse.json(
//         { success: false, error: paramErrors.join(", ") },
//         { status: 400 }
//       );
//     }

//     if (bodyFilters.tableName) {
//       paramsMap.tableName = bodyFilters.tableName;
//     }

//     const [modifiedQuery, queryParams] = replaceQueryParameters(
//       queryConfig.query,
//       paramsMap,
//       bodyFilters.tableName || "locations",
//       reportDef.filtersConfiguration
//     );

//     const pool = new Pool({ connectionString: process.env.DATABASE_URL });
//     let rows;
//     try {
//       const result = await pool.query(modifiedQuery, queryParams);
//       rows = result.rows;
//       console.log("Raw Query Rows:", JSON.stringify(rows, null, 2));
//     } catch (e:any) {
//       console.error("Database query error:", e.message);
//       throw e;
//     } finally {
//       await pool.end();
//     }

//     const formattedResults = rows.map((row: any) => {
//       const formattedRow: Record<string, any> = {};
//       queryConfig.outputFields
//         .filter((field: any) => field.isactive === "Y")
//         .forEach((field: any) => {
//           if (row[field.fieldName] !== undefined) {
//             formattedRow[field.fieldName] = row[field.fieldName];
//           }
//         });
//       return formattedRow;
//     });

//     return NextResponse.json({ success: true, data: formattedResults });
//   } catch (error) {
//     console.error(
//       `Error in POST /api/windows/${windowId}/reports/${id}:`,
//       error
//     );
//     return NextResponse.json(
//       { success: false, error: (error as Error).message },
//       { status: 500 }
//     );
//   } finally {
//     await prisma.$disconnect();
//   }
// }


export async function PUT(req: NextRequest, { params }: { params: { windowId: string; id: string } }) {
  const { windowId, id } = params;

  if (windowId.toLowerCase() !== "report_schema") {
    return NextResponse.json({ success: false, error: "Invalid windowId. Expected 'report_schema'" }, { status: 400 });
  }

  if (!id) {
    return NextResponse.json({ success: false, error: "ID is required" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const { data } = body;

    if (!data) {
      return NextResponse.json({ success: false, error: "Data is required" }, { status: 400 });
    }

    // Validate required fields
    if (!data.name) {
      return NextResponse.json({ success: false, error: "Name is required" }, { status: 400 });
    }

    // Validate report_def JSON
    const reportDefErrors = validateReportDef(data.report_def);
    if (reportDefErrors.length > 0) {
      return NextResponse.json({ success: false, error: reportDefErrors.join(", ") }, { status: 400 });
    }

    // Convert DateTime fields
    convertDateFieldsToISO(data);

    const record = await prisma.report_schema.update({
      where: { id },
      data: {
        name: data.name,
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
    console.error(`Error in PUT /api/windows/${windowId}/reports/${id}:`, error);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { success: false, error: `Unique constraint failed on ${error.meta?.target}` },
          { status: 400 }
        );
      }
      if (error.code === "P2025") {
        return NextResponse.json(
          { success: false, error: `Record with ID ${id} not found` },
          { status: 404 }
        );
      }
    }
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

// export async function DELETE(req: NextRequest, { params }: { params: { windowId: string; id: string } }) {
//   const { windowId, id } = params;

//   if (windowId.toLowerCase() !== "report_schema") {
//     return NextResponse.json({ success: false, error: "Invalid windowId. Expected 'report_schema'" }, { status: 400 });
//   }

//   if (!id) {
//     return NextResponse.json({ success: false, error: "ID is required" }, { status: 400 });
//   }

//   try {
//     await prisma.report_schema.delete({
//       where: { id },
//     });

//     return NextResponse.json({ success: true });
//   } catch (error) {
//     console.error(`Error in DELETE /api/windows/${windowId}/reports/${id}:`, error);
//     if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
//       return NextResponse.json(
//         { success: false, error: `Record with ID ${id} not found` },
//         { status: 404 }
//       );
//     }
//     return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
//   } finally {
//     await prisma.$disconnect();
//   }
// }
