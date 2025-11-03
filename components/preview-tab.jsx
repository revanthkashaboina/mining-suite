"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileText, FileSpreadsheet, Filter, BarChart3 } from "lucide-react"
import { mockPreviewData } from "@/lib/mock-reports"

export default function PreviewTab({ reportConfig }) {
  const [activeMode, setActiveMode] = useState("data")
  const [previewData, setPreviewData] = useState({})
  const [loading, setLoading] = useState(false)

  // Generate preview data when component mounts or config changes
  useEffect(() => {
    generatePreviewData()
  }, [reportConfig])

  const generatePreviewData = async () => {
    setLoading(true)
    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 500))

      // Use mock data based on report ID
      const reportId = reportConfig.id
      if (mockPreviewData[reportId]) {
        setPreviewData(mockPreviewData[reportId])
      } else {
        // Generate sample data for new reports
        setPreviewData(generateSampleData())
      }
    } catch (error) {
      console.error("Error generating preview:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateSampleData = () => {
    const sampleData = {}

    reportConfig.queryConfiguration?.forEach((query) => {
      if (query.isactive === "Y" && query.outputFields) {
        const activeFields = query.outputFields.filter((field) => field.isactive === "Y")
        const rows = []

        // Generate 5 sample rows
        for (let i = 0; i < 5; i++) {
          const row = {}
          activeFields.forEach((field) => {
            switch (field.type) {
              case "String":
                row[field.fieldName] = `Sample ${field.displayName} ${i + 1}`
                break
              case "Numeric":
                row[field.fieldName] = Math.floor(Math.random() * 1000) + 100
                break
              case "Date":
                row[field.fieldName] = new Date(
                  2023,
                  Math.floor(Math.random() * 12),
                  Math.floor(Math.random() * 28) + 1,
                )
                  .toISOString()
                  .split("T")[0]
                break
              default:
                row[field.fieldName] = `Sample Data ${i + 1}`
            }
          })
          rows.push(row)
        }

        sampleData[query.id] = rows
      }
    })

    return sampleData
  }

  const formatValue = (value, field) => {
    if (value === null || value === undefined) return "-"

    switch (field.type) {
      case "Numeric":
        if (
          field.fieldName.toLowerCase().includes("amount") ||
          field.fieldName.toLowerCase().includes("total") ||
          field.fieldName.toLowerCase().includes("price")
        ) {
          return `$${Number(value).toLocaleString()}`
        }
        return Number(value).toLocaleString()
      case "Date":
        return new Date(value).toLocaleDateString()
      default:
        return value.toString()
    }
  }

  const getActiveQueries = () => {
    return reportConfig.queryConfiguration?.filter((query) => query.isactive === "Y") || []
  }

  const getActiveFields = (query) => {
    return (
      query.outputFields
        ?.filter((field) => field.isactive === "Y")
        .sort((a, b) => Number.parseInt(a.sequence_no) - Number.parseInt(b.sequence_no)) || []
    )
  }

  const isGroupingEnabled = (query) => {
    return (
      query.groupingConfiguration?.enabled &&
      query.groupingConfiguration?.levels &&
      query.groupingConfiguration.levels.length > 0
    )
  }

  const groupData = (data, query) => {
    if (!isGroupingEnabled(query)) return data

    const groupingLevels = query.groupingConfiguration.levels
    const grouped = {}

    data.forEach((row) => {
      let currentGroup = grouped

      groupingLevels.forEach((level, index) => {
        const groupValue = row[level.fieldName]
        const groupKey = `${level.fieldName}:${groupValue}`

        if (!currentGroup[groupKey]) {
          currentGroup[groupKey] = {
            level: index,
            fieldName: level.fieldName,
            displayName: level.displayName,
            value: groupValue,
            children: index === groupingLevels.length - 1 ? [] : {},
            subtotals: {},
          }
        }

        if (index === groupingLevels.length - 1) {
          currentGroup[groupKey].children.push(row)
        } else {
          currentGroup = currentGroup[groupKey].children
        }
      })
    })

    return grouped
  }

  const calculateSubtotals = (data, summaryFields) => {
    const subtotals = {}

    summaryFields.forEach((fieldName) => {
      subtotals[fieldName] = data.reduce((sum, row) => {
        const value = Number.parseFloat(row[fieldName]) || 0
        return sum + value
      }, 0)
    })

    return subtotals
  }

  const renderGroupedData = (groupedData, query, level = 0) => {
    const activeFields = getActiveFields(query)
    const rows = []

    Object.entries(groupedData).forEach(([groupKey, group]) => {
      // Group header
      rows.push(
        <TableRow key={`group-${groupKey}`} className={`bg-gray-${50 + level * 25} font-medium`}>
          <TableCell colSpan={activeFields.length} className="py-3">
            <div className="flex items-center">
              <span className="ml-4" style={{ marginLeft: `${level * 20}px` }}>
                {group.displayName}: {group.value}
              </span>
            </div>
          </TableCell>
        </TableRow>,
      )

      // Render children (either more groups or actual data)
      if (Array.isArray(group.children)) {
        // This is the leaf level - render actual data
        group.children.forEach((row, index) => {
          rows.push(
            <TableRow key={`data-${groupKey}-${index}`} className="hover:bg-gray-50">
              {activeFields.map((field) => (
                <TableCell key={field.id} className="py-2" style={{ paddingLeft: `${(level + 1) * 20 + 12}px` }}>
                  {formatValue(row[field.fieldName], field)}
                </TableCell>
              ))}
            </TableRow>,
          )
        })

        // Add subtotals if enabled
        const groupingLevel = query.groupingConfiguration.levels[level]
        if (groupingLevel?.showSubtotal && groupingLevel?.summaryFields?.length > 0) {
          const subtotals = calculateSubtotals(group.children, groupingLevel.summaryFields)

          rows.push(
            <TableRow key={`subtotal-${groupKey}`} className={`bg-gray-${100 + level * 25} font-medium border-t`}>
              {activeFields.map((field, index) => (
                <TableCell key={field.id} className="py-2" style={{ paddingLeft: `${(level + 1) * 20 + 12}px` }}>
                  {index === 0 ? (
                    <span className="text-sm">Subtotal:</span>
                  ) : groupingLevel.summaryFields.includes(field.fieldName) ? (
                    <span className="font-mono">{formatValue(subtotals[field.fieldName], field)}</span>
                  ) : (
                    ""
                  )}
                </TableCell>
              ))}
            </TableRow>,
          )
        }
      } else {
        // This is an intermediate level - render nested groups
        rows.push(...renderGroupedData(group.children, query, level + 1))
      }
    })

    return rows
  }

  const renderQueryPreview = (query) => {
    const queryData = previewData[query.id] || []
    const activeFields = getActiveFields(query)

    if (queryData.length === 0) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No preview data available for this query</p>
        </div>
      )
    }

    const isGrouped = isGroupingEnabled(query)
    const groupedData = isGrouped ? groupData(queryData, query) : null

    return (
      <div className="space-y-4">
        {/* Query Info */}
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium">{query.name}</h4>
            <p className="text-sm text-muted-foreground">{query.description}</p>
          </div>
          <div className="flex gap-2">
            {isGrouped && (
              <Badge variant="secondary">Grouped ({query.groupingConfiguration.levels.length} levels)</Badge>
            )}
            <Badge variant="outline">{queryData.length} rows</Badge>
          </div>
        </div>

        {/* Data Table */}
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                {activeFields.map((field) => (
                  <TableHead key={field.id} className="font-medium">
                    {field.displayName}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isGrouped
                ? renderGroupedData(groupedData, query)
                : queryData.map((row, index) => (
                    <TableRow key={index} className="hover:bg-gray-50">
                      {activeFields.map((field) => (
                        <TableCell key={field.id}>{formatValue(row[field.fieldName], field)}</TableCell>
                      ))}
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </div>

        {/* Grand Total */}
        {isGrouped && query.groupingConfiguration.showGrandTotal && (
          <div className="border rounded-lg bg-gray-50 p-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Grand Total</span>
              <div className="flex gap-4">
                {query.groupingConfiguration.levels[0]?.summaryFields?.map((fieldName) => {
                  const field = activeFields.find((f) => f.fieldName === fieldName)
                  if (!field) return null

                  const total = queryData.reduce((sum, row) => {
                    return sum + (Number.parseFloat(row[fieldName]) || 0)
                  }, 0)

                  return (
                    <div key={fieldName} className="text-right">
                      <div className="text-sm text-muted-foreground">{field.displayName}</div>
                      <div className="font-mono font-medium">{formatValue(total, field)}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Generating preview...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const activeQueries = getActiveQueries()

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{reportConfig.reportName || "Report Preview"}</CardTitle>
              <CardDescription>{reportConfig.description}</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
              <Button variant="outline" size="sm">
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Export Excel
              </Button>
              <Button variant="outline" size="sm">
                <FileText className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Preview Modes */}
      <Tabs value={activeMode} onValueChange={setActiveMode}>
        <TabsList>
          <TabsTrigger value="data">Data Preview</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="config">Configuration</TabsTrigger>
        </TabsList>

        <TabsContent value="data" className="space-y-6">
          {activeQueries.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">No Active Queries</p>
                <p className="text-muted-foreground">Add and activate queries to see preview data</p>
              </CardContent>
            </Card>
          ) : (
            activeQueries.map((query) => (
              <Card key={query.id}>
                <CardContent className="p-6">{renderQueryPreview(query)}</CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="summary" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Report Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{activeQueries.length}</div>
                  <div className="text-sm text-muted-foreground">Active Queries</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {activeQueries.reduce(
                      (sum, query) => sum + (query.outputFields?.filter((f) => f.isactive === "Y").length || 0),
                      0,
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Fields</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {activeQueries.filter((query) => isGroupingEnabled(query)).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Grouped Queries</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {Object.keys(previewData).reduce((sum, queryId) => sum + (previewData[queryId]?.length || 0), 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Rows</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Query Details */}
          <div className="grid gap-4">
            {activeQueries.map((query) => (
              <Card key={query.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{query.name}</CardTitle>
                  <CardDescription>{query.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <Badge variant="outline">Level {query.level}</Badge>
                      <Badge variant={query.isactive === "Y" ? "default" : "secondary"}>
                        {query.isactive === "Y" ? "Active" : "Inactive"}
                      </Badge>
                      {isGroupingEnabled(query) && (
                        <Badge variant="secondary">Grouped ({query.groupingConfiguration.levels.length} levels)</Badge>
                      )}
                    </div>

                    <div>
                      <h5 className="font-medium mb-2">Output Fields ({getActiveFields(query).length})</h5>
                      <div className="flex flex-wrap gap-2">
                        {getActiveFields(query).map((field) => (
                          <Badge key={field.id} variant="outline" className="text-xs">
                            {field.displayName}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {isGroupingEnabled(query) && (
                      <div>
                        <h5 className="font-medium mb-2">Grouping Levels</h5>
                        <div className="space-y-2">
                          {query.groupingConfiguration.levels.map((level, index) => (
                            <div key={level.id || index} className="flex items-center gap-2 text-sm">
                              <Badge variant="outline" className="text-xs">
                                Level {level.level}
                              </Badge>
                              <span>{level.displayName}</span>
                              {level.showSubtotal && (
                                <Badge variant="secondary" className="text-xs">
                                  Subtotals
                                </Badge>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="config" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration Overview</CardTitle>
              <CardDescription>Complete report configuration in JSON format</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-auto max-h-96">
                <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(reportConfig, null, 2)}</pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
