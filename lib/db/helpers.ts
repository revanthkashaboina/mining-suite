// Database helper functions

import { db } from "./in-memory-db"
import { WINDOW_DEFINITIONS } from "./schema"
import type { FilterCondition, SortCondition, IntegrityCheckResult } from "@/lib/types/schema"

export function getWindowDefinition(windowId: string) {
  return WINDOW_DEFINITIONS[windowId]
}

export function getAllWindowDefinitions() {
  return Object.values(WINDOW_DEFINITIONS)
}

export function getTabDefinition(windowId: string, tabId: string) {
  const windowDef = WINDOW_DEFINITIONS[windowId]
  if (!windowDef) return null
  return windowDef.tabs.find((tab:any) => tab.tabId === tabId)
}

export function getTabData(
  windowId: string,
  tabId: string,
  parentId?: string | number,
  page = 1,
  pageSize = 50,
  filters?: FilterCondition[],
  sorts?: SortCondition[],
) {
  const tabDef = getTabDefinition(windowId, tabId)
  if (!tabDef) {
    throw new Error(`Tab ${tabId} not found in window ${windowId}`)
  }

  let data: any[]

  if (parentId && tabDef.parentKeyField) {
    // Get child records
    data = db.getByParentId(tabDef.tableName, tabDef.parentKeyField, parentId)
  } else {
    // Get all records
    data = db.getAll(tabDef.tableName)
  }

  // Apply filters
  if (filters && filters.length > 0) {
    data = applyFilters(data, filters)
  }

  // Apply sorting
  if (sorts && sorts.length > 0) {
    data = applySorting(data, sorts)
  }

  // Pagination
  const total = data.length
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const paginatedData = data.slice(start, end)

  return {
    data: paginatedData,
    total,
    page,
    pageSize,
  }
}

function applyFilters(data: any[], filters: FilterCondition[]): any[] {
  return data.filter((record) => {
    return filters.every((filter) => {
      const value = record[filter.field]
      const filterValue = filter.value

      switch (filter.operator) {
        case "equals":
          return String(value).toLowerCase() === String(filterValue).toLowerCase()
        case "contains":
          return String(value).toLowerCase().includes(String(filterValue).toLowerCase())
        case "startsWith":
          return String(value).toLowerCase().startsWith(String(filterValue).toLowerCase())
        case "endsWith":
          return String(value).toLowerCase().endsWith(String(filterValue).toLowerCase())
        case "gt":
          return Number(value) > Number(filterValue)
        case "lt":
          return Number(value) < Number(filterValue)
        case "gte":
          return Number(value) >= Number(filterValue)
        case "lte":
          return Number(value) <= Number(filterValue)
        case "between":
          return Number(value) >= Number(filterValue) && Number(value) <= Number(filter.value2)
        default:
          return true
      }
    })
  })
}

function applySorting(data: any[], sorts: SortCondition[]): any[] {
  return [...data].sort((a, b) => {
    for (const sort of sorts) {
      const aVal = a[sort.field]
      const bVal = b[sort.field]

      let comparison = 0
      if (aVal < bVal) comparison = -1
      if (aVal > bVal) comparison = 1

      if (comparison !== 0) {
        return sort.direction === "asc" ? comparison : -comparison
      }
    }
    return 0
  })
}

export function searchField(windowId: string, searchTerm: string, limit = 20) {
  const windowDef = WINDOW_DEFINITIONS[windowId]
  if (!windowDef) {
    throw new Error(`Window ${windowId} not found`)
  }

  const mainTab = windowDef.tabs[0]
  const searchFields = [mainTab.displayField]

  // Add additional searchable fields
  mainTab.fields.forEach((field:any) => {
    if (field.type === "text" && field.name !== mainTab.primaryKey && !searchFields.includes(field.name)) {
      searchFields.push(field.name)
    }
  })

  const results = db.search(mainTab.tableName, searchFields, searchTerm)

  return results.slice(0, limit).map((record) => ({
    value: record[mainTab.primaryKey],
    label: record[mainTab.displayField],
    ...record,
  }))
}

export function upsertTabData(
  windowId: string,
  tabId: string,
  data: any,
  mode: "create" | "update",
  userId = "system",
) {
  const tabDef = getTabDefinition(windowId, tabId)
  if (!tabDef) {
    throw new Error(`Tab ${tabId} not found in window ${windowId}`)
  }

  // Validate unique constraints
  tabDef.fields.forEach((field:any) => {
    if (field.validation?.unique && data[field.name]) {
      const existing = db.getAll(tabDef.tableName).find((record) => {
        const isSameValue = record[field.name] === data[field.name]
        const isDifferentRecord = mode === "update" ? record[tabDef.primaryKey] !== data[tabDef.primaryKey] : true
        return isSameValue && isDifferentRecord
      })

      if (existing) {
        throw new Error(`${field.label} must be unique. Value '${data[field.name]}' already exists.`)
      }
    }
  })

  // Calculate fields
  const calculatedData = calculateFields(tabDef, data, windowId)

  // Add audit trail
  const timestamp = new Date().toISOString()
  const auditData = {
    ...calculatedData,
    ...(mode === "create"
      ? {
          created_by: userId,
          created_at: timestamp,
          modified_by: userId,
          modified_at: timestamp,
        }
      : {
          modified_by: userId,
          modified_at: timestamp,
        }),
  }

  if (mode === "create") {
    return db.insert(tabDef.tableName, auditData, tabDef.primaryKey)
  } else {
    const id = auditData[tabDef.primaryKey]
    if (!id) {
      throw new Error(`Primary key ${tabDef.primaryKey} is required for update`)
    }
    return db.update(tabDef.tableName, tabDef.primaryKey, id, auditData)
  }
}

function calculateFields(tabDef: any, data: any, windowId: string): any {
  const result = { ...data }

  // Calculate line_total for transaction lines
  if (data.quantity !== undefined && data.unit_price !== undefined) {
    result.line_total = Number(data.quantity) * Number(data.unit_price)
  }

  // Calculate header total_amount by summing lines
  if (tabDef.isHeaderTab && result[tabDef.primaryKey]) {
    const windowDef = WINDOW_DEFINITIONS[windowId]
    const linesTab = windowDef.tabs.find((t:any) => t.parentTabId === tabDef.tabId)

    if (linesTab && linesTab.parentKeyField) {
      const lines = db.getByParentId(linesTab.tableName, linesTab.parentKeyField, result[tabDef.primaryKey])
      const total = lines.reduce((sum, line) => sum + (Number(line.line_total) || 0), 0)
      result.total_amount = total
    }
  }

  return result
}

export function deleteTabData(windowId: string, tabId: string, id: string | number) {
  const tabDef = getTabDefinition(windowId, tabId)
  if (!tabDef) {
    throw new Error(`Tab ${tabId} not found in window ${windowId}`)
  }

  // Check referential integrity
  const integrityCheck = checkReferentialIntegrity(windowId, tabId, id)
  if (!integrityCheck.canDelete) {
    const refList = integrityCheck.references?.map((ref) => `${ref.windowName} (${ref.count})`).join(", ")
    throw new Error(`Cannot delete: Record is referenced by ${refList}`)
  }

  // If this is a header tab, delete child records too
  if (tabDef.isHeaderTab) {
    const windowDef = WINDOW_DEFINITIONS[windowId]
    windowDef.tabs.forEach((tab:any) => {
      if (tab.parentTabId === tabId && tab.parentKeyField) {
        db.deleteByParentId(tab.tableName, tab.parentKeyField, id)
      }
    })
  }

  return db.delete(tabDef.tableName, tabDef.primaryKey, id)
}

export function checkReferentialIntegrity(windowId: string, tabId: string, id: string | number): IntegrityCheckResult {
  const tabDef = getTabDefinition(windowId, tabId)
  if (!tabDef) {
    return { canDelete: false }
  }

  const references: Array<{ windowId: string; windowName: string; count: number }> = []

  // Check all windows for references to this record
  Object.values(WINDOW_DEFINITIONS).forEach((windowDef) => {
    windowDef.tabs.forEach((tab:any) => {
      tab.fields.forEach((field:any) => {
        // Check if this field references our table
        if (field.searchConfig?.windowId === windowId) {
          const referencingRecords = db.getAll(tab.tableName).filter((record) => record[field.name] === String(id))

          if (referencingRecords.length > 0) {
            references.push({
              windowId: windowDef.windowId,
              windowName: windowDef.windowName,
              count: referencingRecords.length,
            })
          }
        }
      })
    })
  })

  return {
    canDelete: references.length === 0,
    references: references.length > 0 ? references : undefined,
  }
}

// Generate next document number
export function generateDocumentNumber(prefix: string, tableName: string): string {
  const records = db.getAll(tableName)
  const year = new Date().getFullYear()
  const count = records.length + 1
  return `${prefix}-${year}-${String(count).padStart(3, "0")}`
}

export function recalculateHeaderTotals(windowId: string, headerId: string | number) {
  const windowDef = WINDOW_DEFINITIONS[windowId]
  if (!windowDef || windowDef.windowType !== "header-lines") return

  const headerTab = windowDef.tabs.find((t:any) => t.isHeaderTab)
  const linesTab = windowDef.tabs.find((t:any) => !t.isHeaderTab)

  if (!headerTab || !linesTab || !linesTab.parentKeyField) return

  const lines = db.getByParentId(linesTab.tableName, linesTab.parentKeyField, headerId)
  const total = lines.reduce((sum, line) => sum + (Number(line.line_total) || 0), 0)

  db.update(headerTab.tableName, headerTab.primaryKey, headerId, { total_amount: total })
}
