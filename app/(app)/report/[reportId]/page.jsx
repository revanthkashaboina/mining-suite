"use client"

import { useEffect, useState } from "react"
import { Button, Card, Input, Select, Table, Spin, Row, Col, Statistic, DatePicker } from "antd"

const { Option } = Select
const { RangePicker } = DatePicker

export default function ReportPage({ params }) {
  const { reportId } = params
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [queryResults, setQueryResults] = useState({})
  const [filters, setFilters] = useState({})
  const [filterOptions, setFilterOptions] = useState({})
  const [hasRun, setHasRun] = useState(false)

  // Fetch report definition
  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await fetch(`/api/windows/report_schema/reports/${reportId}`)
        const json = await res.json()
        setReport(json.data)

        // Initialize filter values if filters exist
        const initialFilters = {}
        json.data?.report_def?.filtersConfiguration?.forEach((f) => {
          if (f.type === "MultiSelector") {
            initialFilters[f.displayName] = f.defaultValue || []
          } else if (f.type === "DateRange") {
            initialFilters[f.displayName] = null
          } else {
            initialFilters[f.displayName] = f.defaultValue || ""
          }
        })
        setFilters(initialFilters)

        // Fetch filter options for each filter
        if (json.data?.report_def?.filtersConfiguration) {
          fetchFilterOptions(json.data.report_def.filtersConfiguration)
        }
      } catch (err) {
        console.error("Error fetching report:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchReport()
  }, [reportId])

  // Fetch filter options from lookup API
  const fetchFilterOptions = async (displayConfig) => {
    const options = {}
    
    for (const filter of displayConfig) {
      if (filter.fkTableName) {
        try {
          const res = await fetch(
            `/api/windows/${filter.fkTableName}/records`,{
              method: 'POST',
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({}),
            }
          )
          const json = await res.json()
          options[filter.displayName] = json.data || []
        } catch (err) {
          console.error(`Error fetching options for ${filter.displayName}:`, err)
          options[filter.displayName] = []
        }
      }
    }
    
    setFilterOptions(options)
  }

  // Handle filter change
  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  // Run report
  const handleRun = async () => {
    if (!report?.report_def?.queryConfiguration) return
    setRunning(true)
    setHasRun(true)

    const results = {}
    try {
      for (const query of report.report_def.queryConfiguration) {
        const queryId = query.id

        // Prepare filters for API - convert arrays to comma-separated strings
        const filterParams = {}
        Object.keys(filters).forEach(key => {
          const value = filters[key]
          if (!value || (Array.isArray(value) && value.length === 0)) {
            // Skip empty values
            return
          }
          if (Array.isArray(value)) {
            // Check if it's a date range array from RangePicker
            if (value.length === 2 && value[0] && value[1]) {
              // Format date range as startDate,endDate
              const startDate = value[0].format ? value[0].format('YYYY-MM-DD') : value[0]
              const endDate = value[1].format ? value[1].format('YYYY-MM-DD') : value[1]
              filterParams[key] = `${startDate},${endDate}`
            } else {
              // Regular array (MultiSelector)
              filterParams[key] = value.join(',')
            }
          } else {
            filterParams[key] = value
          }
        })

        // Send filters as query params
        const queryParams = new URLSearchParams({ queryId, ...filterParams }).toString()
        const res = await fetch(
          `/api/windows/report_schema/reports/${reportId}?${queryParams}`
        )

        const json = await res.json()
        results[queryId] = json.data || []
      }
      setQueryResults(results)
    } catch (err) {
      console.error("Error running report:", err)
    } finally {
      setRunning(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spin size="large" tip="Loading report..." />
      </div>
    )
  }

  if (!report) {
    return <div className="p-6 text-red-500">No report found</div>
  }

  const { report_def } = report

  return (
    <div className="p-6 space-y-6" style={{ fontSize: '12px' }}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">{report.name}</h1>
        <Button type="primary" onClick={handleRun} loading={running}>
          {running ? "Running..." : "Run Report"}
        </Button>
      </div>

      {/* Filters Section */}
      {report_def.filtersConfiguration?.length > 0 && (
        <Card title="Filters" className="mb-6" style={{ fontSize: '12px' }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {report_def.filtersConfiguration.map((filter, i) => {
              const {displayName, type, fieldName } = filter
              const value = filters[displayName]
              const options = filterOptions[displayName] || []

              // MultiSelector - allows multiple selections
              if (type === "MultiSelector") {
                return (
                  <div key={i}>
                    <label className="block text-sm font-medium mb-1">
                      {displayName || fieldName}
                    </label>
                    <Select
                      mode="multiple"
                      style={{ width: '100%', fontSize: '12px' }}
                      placeholder={`Select ${displayName || fieldName}`}
                      value={value || []}
                      onChange={(val) => handleFilterChange(displayName, val)}
                      showSearch
                      optionFilterProp="children"
                      loading={options.length === 0}
                      maxTagCount="responsive"
                    >
                      {options.map((opt, j) => (
                        <Option key={j} value={opt.id}>
                          {opt.name|| opt.department_name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                )
              }

              // Selector - single selection only
              if (type === "Selector" || filter.fkTableName) {
                return (
                  <div key={i}>
                    <label className="block text-sm font-medium mb-1">
                      {displayName || fieldName}
                    </label>
                    <Select
                      style={{ width: '100%', fontSize: '12px' }}
                      placeholder={`Select ${displayName || fieldName}`}
                      value={value || undefined}
                      onChange={(val) => handleFilterChange(displayName, val)}
                      showSearch
                      optionFilterProp="children"
                      loading={options.length === 0}
                      allowClear
                    >
                      {options.map((opt, j) => (
                        <Option key={j} value={opt.value || opt.id}>
                          {opt.label || opt.name || opt.value}
                        </Option>
                      ))}
                    </Select>
                  </div>
                )
              }

              // Date filter
              if (type === "date") {
                return (
                  <div key={i}>
                    <label className="block text-sm font-medium mb-1">
                      {displayName || fieldName}
                    </label>
                    <Input
                      type="date"
                      style={{ fontSize: '12px' }}
                      value={value}
                      onChange={(e) => handleFilterChange(displayName, e.target.value)}
                    />
                  </div>
                )
              }

              // Date Range filter
              if (type === "DateRange") {
                return (
                  <div key={i}>
                    <label className="block text-sm font-medium mb-1">
                      {displayName || fieldName}
                    </label>
                    <RangePicker
                      style={{ width: '100%', fontSize: '12px' }}
                      value={value}
                      onChange={(dates) => handleFilterChange(displayName, dates)}
                      format="YYYY-MM-DD"
                    />
                  </div>
                )
              }

              // Default text input
              return (
                <div key={i}>
                  <label className="block text-sm font-medium mb-1">
                    {displayName || fieldName}
                  </label>
                  <Input
                    type="text"
                    style={{ fontSize: '12px' }}
                    placeholder={`Enter ${displayName || fieldName}`}
                    value={value}
                    onChange={(e) => handleFilterChange(displayName, e.target.value)}
                  />
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Query Results Section - Only show after running report */}
      {hasRun && report_def.queryConfiguration?.map((query) => {
        const queryId = query.id
        const resultData = queryResults[queryId] || []

        // Handle Badge Type
        if (query.type === "badge") {
          // Support APIs that return either an array of items or a single object
          const badgeItems = Array.isArray(resultData) ? resultData : (resultData ? [resultData] : [])

          return (
            <>
              {badgeItems.length !== 0  && (
                      <Row gutter={[16, 16]} key={query.id}>
                        {badgeItems.map((item, index) => {
                          // Get all keys from the item to display as badges
                          return Object.entries(item).map(([key, value], subIndex) => (
                            <Col xs={24} sm={12} md={6} key={`${index}-${subIndex}`}>
                              <Card className="text-center shadow-sm hover:shadow-md transition-shadow" style={{ fontSize: '12px' }}>
                                <Statistic
                                  title={key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                  // Render values that are zero or string '0' as valid
                                  value={value === null || value === undefined ? '-' : value}
                                  valueStyle={{ color: '#1890ff', fontSize: '20px' }}
                                />
                              </Card>
                            </Col>
                          ))
                        })}
                      </Row>
              )}
            </>
          )
        }

        // Handle Table Type
        if (query.type === "table") {
          // Group data by level if level key exists
          const groupedByLevel = {}
          
          resultData.forEach((row) => {
            const level = row.level !== undefined ? row.level : 'default'
            if (!groupedByLevel[level]) {
              groupedByLevel[level] = []
            }
            groupedByLevel[level].push(row)
          })

          const levels = Object.keys(groupedByLevel)

          // Generate columns from the data
          let columns = []
          
          if (resultData.length > 0) {
            const dataKeys = Object.keys(resultData[0]).filter(key => key !== 'level')
            columns = dataKeys.map((key) => {
              const outputField = query.outputFields?.find(f => f.fieldName === key)
              
              return {
                title: outputField?.displayName || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                dataIndex: key,
                key: key,
                ellipsis: true,
                onHeaderCell: () => ({
                  style: { cursor: 'pointer' }
                }),
              }
            })
          } else if (query.outputFields) {
            columns = query.outputFields.map((f) => ({
              title: f.displayName || f.fieldName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
              dataIndex: f.fieldName,
              key: f.fieldName,
              ellipsis: true,
              onHeaderCell: () => ({
                style: { cursor: 'pointer' }
              }),
            }))
          }

          return (
            <div key={query.id}>
              {levels.length === 0 ? (
                <Card title={query.name} className="mb-6" style={{ fontSize: '12px' }}>
                  <Table
                    columns={columns}
                    dataSource={[]}
                    loading={running}
                    pagination={false}
                    scroll={{ x: 'max-content' }}
                    style={{ fontSize: '12px' }}
                    onRow={() => ({
                      style: { cursor: 'pointer' }
                    })}
                    locale={{
                      emptyText: "No data available",
                    }}
                  />
                </Card>
              ) : (
                <Row gutter={[16, 16]} className="mb-6">
                  {levels.map((level) => {
                    const levelData = groupedByLevel[level]
                    const dataSource = levelData.map((row, index) => ({
                      ...row,
                      key: row.id || row.location_id || index,
                    }))

                    const levelTitle = level === 'default' ? query.name : `${query.name} - Level ${level}`

                    return (
                      <Col xs={24} lg={levels.length > 1 ? 12 : 24} key={level}>
                        <Card title={levelTitle} className="h-full" style={{ fontSize: '12px' }}>
                          <Table
                            columns={columns}
                            dataSource={dataSource}
                            loading={running && dataSource.length === 0}
                            pagination={false}
                            scroll={{ x: 'max-content' }}
                            size="small"
                            style={{ fontSize: '12px' }}
                            onRow={() => ({
                              style: { cursor: 'pointer' }
                            })}
                          />
                        </Card>
                      </Col>
                    )
                  })}
                </Row>
              )}
            </div>
          )
        }

        return null
      })}
    </div>
  )
}