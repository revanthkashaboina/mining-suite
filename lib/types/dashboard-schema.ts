// Schema types for dashboard and report definitions

export type WidgetType =
  | "stat-card"
  | "bar-chart"
  | "line-chart"
  | "pie-chart"
  | "area-chart"
  | "table"
  | "activity-feed"

export type AggregationType = "sum" | "count" | "avg" | "min" | "max"

export interface DataQuery {
  // SQL query or API endpoint
  source: string
  // Query type
  type: "sql" | "api"
  // Parameters for the query
  params?: Record<string, any>
  // Refresh interval in seconds (0 = no auto-refresh)
  refreshInterval?: number
}

export interface WidgetFilter {
  field: string
  label: string
  type: "select" | "date-range" | "search"
  options?: Array<{ label: string; value: any }>
  defaultValue?: any
}

export interface StatCardWidget {
  type: "stat-card"
  title: string
  icon?: string
  dataQuery: DataQuery
  valueField: string
  descriptionField?: string
  format?: "number" | "currency" | "percentage"
  trend?: {
    field: string
    format: "percentage" | "number"
  }
}

export interface ChartWidget {
  type: "bar-chart" | "line-chart" | "pie-chart" | "area-chart"
  title: string
  dataQuery: DataQuery
  xAxisField: string
  yAxisField: string | string[] // Can have multiple series
  colorField?: string
  colors?: string[]
  legend?: boolean
  stacked?: boolean
}

export interface TableWidget {
  type: "table"
  title: string
  dataQuery: DataQuery
  columns: Array<{
    field: string
    label: string
    format?: "text" | "number" | "currency" | "date" | "badge"
    width?: number
  }>
  pageSize?: number
  sortable?: boolean
}

export interface ActivityFeedWidget {
  type: "activity-feed"
  title: string
  dataQuery: DataQuery
  itemTemplate: {
    titleField: string
    descriptionField: string
    timeField: string
    iconField?: string
  }
  maxItems?: number
}

export type Widget = StatCardWidget | ChartWidget | TableWidget | ActivityFeedWidget

export interface WidgetLayout {
  widget: Widget
  // Grid position and size
  gridColumn?: string // e.g., "span 1", "span 2"
  gridRow?: string
  className?: string
}

export interface DashboardDefinition {
  dashboardId: string
  name: string
  description?: string
  icon?: string
  // Global filters that apply to all widgets
  filters?: WidgetFilter[]
  // Widget layout
  layout: WidgetLayout[]
  // Permissions
  permissions?: {
    roles?: string[]
    users?: string[]
  }
  // Refresh settings
  autoRefresh?: boolean
  refreshInterval?: number
}

// Report Schema Types

export type ReportColumnType = "text" | "number" | "currency" | "date" | "datetime" | "badge" | "boolean"

export interface ReportColumn {
  field: string
  label: string
  type: ReportColumnType
  width?: number
  sortable?: boolean
  filterable?: boolean
  aggregation?: AggregationType
  format?: string
}

export interface ReportFilter {
  field: string
  label: string
  type: "text" | "number" | "date" | "select" | "multi-select" | "date-range"
  options?: Array<{ label: string; value: any }>
  defaultValue?: any
  operator?: "equals" | "contains" | "between" | "in" | "gt" | "lt"
}

export interface ReportGrouping {
  field: string
  label: string
  aggregations?: Array<{
    field: string
    type: AggregationType
    label: string
  }>
}

export interface ReportDefinition {
  reportId: string
  name: string
  description?: string
  icon?: string
  // Data source
  dataQuery: DataQuery
  // Columns to display
  columns: ReportColumn[]
  // Available filters
  filters?: ReportFilter[]
  // Grouping options
  grouping?: ReportGrouping[]
  // Default sorting
  defaultSort?: Array<{
    field: string
    direction: "asc" | "desc"
  }>
  // Export options
  exportFormats?: Array<"csv" | "excel" | "pdf">
  // Permissions
  permissions?: {
    roles?: string[]
    users?: string[]
  }
}

export interface DashboardRegistry {
  [key: string]: DashboardDefinition
}

export interface ReportRegistry {
  [key: string]: ReportDefinition
}
