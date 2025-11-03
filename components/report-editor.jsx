"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Save, Play, Braces, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Copy } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import BasicInfoTab from "@/components/basic-info-tab"
import FiltersTab from "@/components/filters-tab"
import QueriesTab from "@/components/queries-tab"
import GroupingTab from "@/components/grouping-tab"
import AdvancedSettingsTab from "@/components/advanced-settings-tab"
import PreviewTab from "@/components/preview-tab"
import axios from "axios"

// Add migration function at the top of the component
const migrateReportGroupingStructure = (reportConfig) => {
  // Check if we have old report-level grouping that needs migration
  if (reportConfig.report_def.groupingConfiguration && reportConfig.report_def.groupingConfiguration.perQuery) {
    console.log("Migrating report-level grouping to query-level grouping")

    const oldGroupingConfig = reportConfig.report_def.groupingConfiguration

    const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
      // Find matching grouping configuration for this query
      const queryGrouping = oldGroupingConfig.perQuery.find((pg) => pg.queryId === query.id)

      if (queryGrouping) {
        return {
          ...query,
          groupingConfiguration: {
            enabled: oldGroupingConfig.enabled || false,
            levels: queryGrouping.levels || [],
            showSubtotals: oldGroupingConfig.showSubtotals || true,
            showGrandTotal: oldGroupingConfig.showGrandTotal || true,
            drillDownPath: oldGroupingConfig.drillDownPath || [],
          },
        }
      } else {
        // No specific grouping for this query, create default
        return {
          ...query,
          groupingConfiguration: {
            enabled: false,
            levels: [],
            showSubtotals: true,
            showGrandTotal: true,
            drillDownPath: [],
          },
        }
      }
    })

    // Return updated config without report-level grouping
    const { groupingConfiguration, ...restConfig } = reportConfig
    return {
      ...restConfig,
      queryConfiguration: updatedQueries,
    }
  }

  // Check if we have old report-level grouping without perQuery (even older structure)
  if (
    reportConfig.groupingConfiguration &&
    !reportConfig.groupingConfiguration.perQuery &&
    reportConfig.groupingConfiguration.levels
  ) {
    console.log("Migrating legacy report-level grouping to query-level grouping")

    const oldGroupingConfig = reportConfig.groupingConfiguration

    // Apply the same grouping to all queries (fallback behavior)
    const updatedQueries = reportConfig.queryConfiguration.map((query) => {
      return {
        ...query,
        groupingConfiguration: {
          enabled: oldGroupingConfig.enabled || false,
          levels: oldGroupingConfig.levels || [],
          showSubtotals: oldGroupingConfig.showSubtotals || true,
          showGrandTotal: oldGroupingConfig.showGrandTotal || true,
          drillDownPath: oldGroupingConfig.drillDownPath || [],
        },
      }
    })

    // Return updated config without report-level grouping
    const { groupingConfiguration, ...restConfig } = reportConfig
    return {
      ...restConfig,
      queryConfiguration: updatedQueries,
    }
  }

  return reportConfig
}

export default function ReportEditor({ report, onSave, onCancel, mode }) {
  const [activeTab, setActiveTab] = useState("basic")
  const [showJsonDialog, setShowJsonDialog] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const [reportConfig, setReportConfig] = useState({
    reportName: "",
    description: "",
    report_def: {
      reportName: "test report",
      id: '12345657',
      type: "summary",
      filtersConfiguration: [],
      queryConfiguration: [],
      // groupingConfiguration: {
      //   enabled: false,
      //   levels: [],
      //   showSubtotals: true,
      //   showGrandTotal: true,
      //   drillDownPath: [],
      // },
      displayConfiguration: {
        chartType: "table",
        formatting: {
          theme: "default",
          fontSize: "medium",
          headerColor: "#1f2937",
          alternateRowColors: true,
          showGridLines: true,
          compactMode: false,
        },
        currency: {
          code: "USD",
          symbol: "$",
          position: "before",
          decimalPlaces: 2,
          thousandsSeparator: ",",
          decimalSeparator: ".",
        },
        pivotConfig: {
          enabled: "N",
          rows: [],
          columns: [],
          values: [],
        },
      },
      // advancedSettings: {
      //   scheduling: {
      //     enabled: "N",
      //     frequency: "daily",
      //     time: "09:00",
      //     timezone: "UTC",
      //     recipients: [],
      //     format: "pdf",
      //   },
      //   export: {
      //     formats: ["pdf", "excel", "csv"],
      //     defaultFormat: "pdf",
      //     includeFilters: "Y",
      //   },
      //   notifications: {
      //     onCompletion: "N",
      //     onError: "Y",
      //     onSchedule: "N",
      //     emailRecipients: [],
      //   },
      // },
    }
  })

  useEffect(() => {
    if (report) {
      let configToSet

      if (report.reportConfigurations) {
        // If we have the full report details
        configToSet = {
          ...report.reportConfigurations,
        }
      } else {
        configToSet = {
          ...reportConfig,
          ...report,
        }
      }

      // Apply migration if needed
      const migratedConfig = migrateReportGroupingStructure(configToSet)
      setReportConfig(migratedConfig)
    }
  }, [report])

  const handleSave = async () => {
    if (!reportConfig.reportName.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a report name.",
        variant: "destructive",
      })
      return
    }

    try {
      setLoading(true)
      await onSave(reportConfig)
    } catch (error) {
      console.error("Failed to save report:", error)
      toast({
        title: "Error",
        description: error.response?.data?.message || error.message || "Failed to save report. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePublishSingle = async () => {
    if (!report?.reportId) {
      toast({
        title: "Error",
        description: "Cannot publish unsaved report. Please save first.",
        variant: "destructive",
      })
      return
    }

    try {
      setLoading(true)

      const response = await axios({
        method: "POST",
        url: "/api/reports/publish",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : undefined,
        },
        data: { reportId: report.reportId },
      })

      if (response.data.success) {
        toast({
          title: response.data.data.title || "Success",
          description: response.data.message || "Report published successfully.",
        })
      } else {
        throw new Error(response.data.message)
      }
    } catch (error) {
      console.error("Failed to publish report:", error)
      toast({
        title: "Error",
        description: error.response?.data?.message || error.message || "Failed to publish report. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const generateReportJson = () => {
    return JSON.stringify(reportConfig, null, 2)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onCancel} disabled={loading}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Reports
              </Button>
              <div>
                <h1 className="text-2xl font-bold">{mode === "edit" ? "Edit Report" : "Create New Report"}</h1>
                <p className="text-muted-foreground">{reportConfig.reportName || "Configure your report settings"}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Dialog open={showJsonDialog} onOpenChange={setShowJsonDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" disabled={!reportConfig.reportName || loading}>
                    <Braces className="w-4 h-4 mr-2" />
                    View JSON
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Braces className="w-5 h-5" />
                      Report JSON Structure
                    </DialogTitle>
                    <DialogDescription>Complete JSON definition of your current report configuration</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        Report Definition Schema v1.0
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigator.clipboard.writeText(generateReportJson())}
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Copy JSON
                      </Button>
                    </div>
                    <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-auto max-h-96">
                      <pre className="text-xs whitespace-pre-wrap">{generateReportJson()}</pre>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {mode === "edit" && (
                <Button variant="outline" onClick={handlePublishSingle} disabled={loading}>
                  <Upload className="w-4 h-4 mr-2" />
                  Publish
                </Button>
              )}

              <Button onClick={handleSave} disabled={!reportConfig.reportName || loading}>
                <Save className="w-4 h-4 mr-2" />
                {loading ? "Saving..." : "Save Report"}
              </Button>

              <Button disabled={reportConfig.report_def?.queryConfiguration.length === 0 || loading}>
                <Play className="w-4 h-4 mr-2" />
                Generate Preview
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-3">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic" className="cursor-pointer">Basic Info</TabsTrigger>
            <TabsTrigger value="filters" className="cursor-pointer">Filters</TabsTrigger>
            <TabsTrigger value="queries" className="cursor-pointer">Queries</TabsTrigger>
            {/* <TabsTrigger value="grouping" className="cursor-pointer">Grouping</TabsTrigger> */}
            {/* <TabsTrigger value="settings" className="cursor-pointer">Advanced Settings</TabsTrigger> */}
            {/* <TabsTrigger value="preview" className="cursor-pointer">Preview</TabsTrigger> */}
          </TabsList>


          <TabsContent value="basic">
            <BasicInfoTab reportConfig={reportConfig} setReportConfig={setReportConfig} />
          </TabsContent>

          <TabsContent value="filters">
            <FiltersTab reportConfig={reportConfig} setReportConfig={setReportConfig} />
          </TabsContent>

          <TabsContent value="queries">
            <QueriesTab reportConfig={reportConfig} setReportConfig={setReportConfig} />
          </TabsContent>

          <TabsContent value="grouping">
            <GroupingTab reportConfig={reportConfig} setReportConfig={setReportConfig} />
          </TabsContent>

          <TabsContent value="settings">
            <AdvancedSettingsTab reportConfig={reportConfig} setReportConfig={setReportConfig} />
          </TabsContent>

          <TabsContent value="preview">
            <PreviewTab reportConfig={reportConfig} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
