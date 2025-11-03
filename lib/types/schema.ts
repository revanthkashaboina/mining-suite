// Core schema types for the schema-driven forms system

export type FieldType =
  | "text"
  | "number"
  | "date"
  | "datetime"
  | "select"
  | "search"
  | "textarea"
  | "checkbox"
  | "email"
  | "checkbox-group"
  | "currency"
  | "lookup"

export interface AuditFields {
  created_by?: string
  created_at?: string
  modified_by?: string
  modified_at?: string
}

export interface FilterCondition {
  field: string
  operator: "equals" | "contains" | "startsWith" | "endsWith" | "gt" | "lt" | "gte" | "lte" | "between"
  value: any
  value2?: any // For 'between' operator
}

export interface SortCondition {
  field: string
  direction: "asc" | "desc"
}

export interface FieldCondition {
  field: string
  operator: "equals" | "notEquals" | "contains" | "greaterThan" | "lessThan" | "in" | "notIn"
  value: any
}

export interface DynamicOptions {
  dependsOn: string // Field name that this depends on
  optionsMap: Record<string, Array<{ label: string; value: string | number }>>
}

export interface FieldDependency {
  // Field to watch for changes
  sourceField: string
  // Condition to evaluate
  condition: {
    operator: "equals" | "notEquals" | "in" | "notIn" | "greaterThan" | "lessThan"
    value: any
  }
  // Action to take when condition is met
  action: "show" | "hide" | "require" | "optional" | "enable" | "disable"
}

export interface CascadingOptions {
  // Field that controls the options
  dependsOn: string
  // API endpoint or function to fetch options based on parent value
  optionsSource: string
  // Map parent value to filter parameter
  filterParam?: string
}

export interface FieldDefinition {
  name: string
  label: string
  type: FieldType
  required?: boolean
  readonly?: boolean
  isDisplayed?:boolean
  defaultValue?: any
  placeholder?: string
  calculated?: boolean
  calculationFn?: string // Function name for calculation
  validation?: {
    min?: number
    max?: number
    pattern?: string
    message?: string
    unique?: boolean // Added unique constraint
    crossFieldValidation?: string // Cross-field validation function name
  }
  // For select and search fields
  searchConfig?: {
    windowId: string
    displayField: string
    valueField: string
    searchFields: string[]
  }
  options?: Array<{ label: string; value: string | number }>
  fkTable?:any
  dynamicOptions?: DynamicOptions // Options that change based on another field
  // Grid column configuration
  gridConfig?: {
    width?: number
    sortable?: boolean
    filterable?: boolean
    hidden?: boolean
  }
  dependencies?: FieldDependency[]
  cascadingOptions?: CascadingOptions
  group?: string
}

export interface TabDefinition {
  tabId: string
  tabName: string
  tableName: string
  fields: FieldDefinition[]
  primaryKey: string
  displayField: string
  isHeaderTab?: boolean
  parentTabId?: string
  parentKeyField?: string
}

export interface WindowDefinition {
  windowId: string
  windowName: string
  windowType: "single" | "header-lines"
  icon?: string
  tabs: TabDefinition[]
  permissions?: {
    create?: boolean
    read?: boolean
    update?: boolean
    delete?: boolean
  }
}

export interface TabDataResponse<T = any> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface SearchFieldResponse {
  data: Array<{
    value: string | number
    label: string
    [key: string]: any
  }>
}

export interface UpsertRequest<T = any> {
  windowId: string
  tabId: string
  data: T
  mode: "create" | "update"
  userId?: string // Added user tracking
}

export interface DeleteRequest {
  windowId: string
  tabId: string
  id: string | number
}

export interface IntegrityCheckResult {
  canDelete: boolean
  references?: Array<{
    windowId: string
    windowName: string
    count: number
  }>
}
