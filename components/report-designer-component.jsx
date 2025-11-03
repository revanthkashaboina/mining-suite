"use client"

import { useState, useEffect } from "react"
import { Plus, Search, Filter, MoreVertical, Edit, Trash2, Copy, Upload, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import ReportEditor from "@/components/report-editor"
import { mockReports, migrateReportGrouping } from "@/lib/mock-reports"
import axios from "axios"

export default function ReportDesignerComponent() {
  const [reports, setReports] = useState([])
  const [filteredReports, setFilteredReports] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedReport, setSelectedReport] = useState(null)
  const [showEditor, setShowEditor] = useState(false)
  const [editorMode, setEditorMode] = useState("create") // 'create' or 'edit'
  const [loading, setLoading] = useState(false)
  const [showBulkActions, setShowBulkActions] = useState(false)
  const [selectedReports, setSelectedReports] = useState([])
  const { toast } = useToast()

  // Function to get token from cookies
  const getTokenFromCookies = () => {
    if (typeof document !== "undefined") {
      const cookies = document.cookie.split(";")
      for (const cookie of cookies) {
        const [name, value] = cookie.trim().split("=")
        if (name === "token" || name === "authToken" || name === "access_token") {
          return value
        }
      }
    }
    return null
  }

  // Load reports on component mount
  useEffect(() => {
    loadReports()
  }, [])

  // Filter reports based on search term
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredReports(reports)
    } else {
      const filtered = reports.filter(
        (report) =>
          report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.moduleName.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredReports(filtered)
    }
  }, [searchTerm, reports])

  const loadReports = async () => {
    setLoading(true)
    try {
      const token = getTokenFromCookies()

      // Try to fetch from API first
      try {
        const response = await axios({
          method: "GET",
          url: "/api/windows/report_schema/reports",
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : undefined,
          },
        })

        console.log({response})

        if (response.data.success && response.data.data) {
          // Apply migration to reports from API
          const migratedReports = response.data.data.map((report) => migrateReportGrouping(report))
          setReports(migratedReports)
        } else {
          throw new Error("API response format invalid")
        }
      } catch (apiError) {
        console.log("API not available, using mock data:", apiError.message)
        // Fallback to mock data (already migrated)
        setReports(mockReports)
      }
    } catch (error) {
      console.error("Error loading reports:", error)
      toast({
        title: "Error",
        description: "Failed to load reports. Using sample data.",
        variant: "destructive",
      })
      // Use mock data as final fallback
      setReports(mockReports)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateReport = () => {
    setSelectedReport(null)
    setEditorMode("create")
    setShowEditor(true)
  }

  const handleEditReport = async (report) => {
    setLoading(true)
    try {
      // const token = getTokenFromCookies()

      // Try to fetch full report details from API
      try {
        const response = await axios({
          method: "GET",
          url: `/api/windows/report_schema/reports/${report.id}`,
          headers: {
            "Content-Type": "application/json",
          },
        })

        if (response.data.success && response.data.data) {
          const migratedReport = migrateReportGrouping(response.data.data)
          setSelectedReport(migratedReport)
        } else {
          throw new Error("Failed to fetch report details")
        }
      } catch (apiError) {
        console.log("API not available, using mock data for edit:", apiError.message)
        const mockReport = mockReports.find((r) => r.reportId === report.reportId)
        if (mockReport) {
          setSelectedReport(mockReport)
        } else {
          throw new Error("Report not found in mock data")
        }
      }

      setEditorMode("edit")
      setShowEditor(true)
    } catch (error) {
      console.error("Error loading report for edit:", error)
      toast({
        title: "Error",
        description: "Failed to load report details for editing.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveReport = async (reportConfig) => {
    try {
      const bodyData = { data: reportConfig }
      const response = await axios({
        method: "POST",
        url: "/api/windows/report_schema/reports",
        headers: {
          "Content-Type": "application/json",
        },
        data: bodyData,
      })

      console.log({response})

      if (response.data.success) {
        toast({
          title: response.data.data.title || "Success",
          description: response.data.message || "Report saved successfully.",
        })

        // Refresh the reports list
        await loadReports()
        setShowEditor(false)
        setSelectedReport(null)
      } else {
        throw new Error(response.data.message || "Failed to save report")
      }
    } catch (error) {
      console.error("Error saving report:", error)

      // For demo purposes, simulate successful save with mock data
      if (error.message.includes("API") || error.code === "ERR_NETWORK") {
        toast({
          title: "Demo Mode",
          description: "Report saved successfully (demo mode - changes not persisted).",
        })

        // Update local state for demo
        const newReport = {
          reportId: reportConfig.id || `demo_${Date.now()}`,
          moduleId: reportConfig.moduleId,
          name: reportConfig.reportName,
          description: reportConfig.description,
          moduleName: "Demo Module",
          status: "Active",
          createdBy: "Demo User",
          createdDate: new Date().toISOString().split("T")[0],
          reportConfigurations: reportConfig,
        }

        if (editorMode === "create") {
          setReports((prev) => [newReport, ...prev])
        } else {
          setReports((prev) => prev.map((r) => (r.reportId === reportConfig.id ? newReport : r)))
        }

        setShowEditor(false)
        setSelectedReport(null)
      } else {
        throw error
      }
    }
  }

  const handleDeleteReport = async (reportId) => {
    if (!confirm("Are you sure you want to delete this report?")) return

    try {
      const token = getTokenFromCookies()

      const response = await axios({
        method: "DELETE",
        url: `/api/reports/${reportId}`,
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      })

      if (response.data.success) {
        toast({
          title: "Success",
          description: "Report deleted successfully.",
        })
        await loadReports()
      } else {
        throw new Error(response.data.message || "Failed to delete report")
      }
    } catch (error) {
      console.error("Error deleting report:", error)

      // For demo purposes, simulate successful delete
      if (error.message.includes("API") || error.code === "ERR_NETWORK") {
        toast({
          title: "Demo Mode",
          description: "Report deleted successfully (demo mode).",
        })
        setReports((prev) => prev.filter((r) => r.reportId !== reportId))
      } else {
        toast({
          title: "Error",
          description: "Failed to delete report.",
          variant: "destructive",
        })
      }
    }
  }

  const handleDuplicateReport = async (report) => {
    try {
      // Create a copy with new ID and modified name
      const duplicatedConfig = {
        ...report.reportConfigurations,
        id: null, // Will be generated by backend
        reportName: `${report.name} (Copy)`,
        description: `Copy of ${report.description}`,
      }

      await handleSaveReport(duplicatedConfig)
    } catch (error) {
      console.error("Error duplicating report:", error)
      toast({
        title: "Error",
        description: "Failed to duplicate report.",
        variant: "destructive",
      })
    }
  }

  const handleBulkPublish = async () => {
    if (selectedReports.length === 0) return

    try {
      const token = getTokenFromCookies()

      const response = await axios({
        method: "POST",
        url: "/api/reports/publish",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : undefined,
        },
        data: { reportIds: selectedReports },
      })

      if (response.data.success) {
        toast({
          title: "Success",
          description: `${selectedReports.length} reports published successfully.`,
        })
        setSelectedReports([])
        setShowBulkActions(false)
        await loadReports()
      } else {
        throw new Error(response.data.message || "Failed to publish reports")
      }
    } catch (error) {
      console.error("Error publishing reports:", error)
      toast({
        title: "Error",
        description: "Failed to publish selected reports.",
        variant: "destructive",
      })
    }
  }


  if (showEditor) {
    return (
      <ReportEditor
        report={selectedReport}
        onSave={handleSaveReport}
        onCancel={() => {
          setShowEditor(false)
          setSelectedReport(null)
        }}
        mode={editorMode}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold">Report Designer</h1>
            </div>
            <div className="flex gap-3">
              {selectedReports.length > 0 && (
                <Button variant="outline" onClick={() => setShowBulkActions(true)}>
                  <Upload className="w-4 h-4 mr-2" />
                  Bulk Actions ({selectedReports.length})
                </Button>
              )}
              <Button onClick={handleCreateReport}>
                <Plus className="w-4 h-4 mr-2" />
                Create Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent >
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search reports by name, description, or module..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline">
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Reports Table */}
        <Card>
          <CardHeader>
            <CardTitle>Reports ({filteredReports.length})</CardTitle>
            <CardDescription>Manage your ERP reports and configurations</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3">Loading reports...</span>
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No reports found</h3>
                <p className="text-gray-500 mb-6">
                  {searchTerm ? "No reports match your search criteria." : "Get started by creating your first report."}
                </p>
                {!searchTerm && (
                  <Button onClick={handleCreateReport}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Report
                  </Button>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <input
                        type="checkbox"
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedReports(filteredReports.map((r) => r.reportId))
                          } else {
                            setSelectedReports([])
                          }
                        }}
                        checked={selectedReports.length === filteredReports.length && filteredReports.length > 0}
                      />
                    </TableHead>
                    <TableHead>Name</TableHead>
                    {/* <TableHead>Module</TableHead> */}
                    <TableHead>Created By</TableHead>
                    <TableHead>Created Date</TableHead>
                    <TableHead>Queries</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.map((report) => (
                    <TableRow key={report.reportId} className="hover:bg-gray-50">
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedReports.includes(report.reportId)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedReports([...selectedReports, report.reportId])
                            } else {
                              setSelectedReports(selectedReports.filter((id) => id !== report.reportId))
                            }
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{report.name}</div>
                          <div className="text-sm text-muted-foreground">{report.description}</div>
                        </div>
                      </TableCell>
                      {/* <TableCell>
                        <Badge variant="outline">{report.report_def?.moduleId}</Badge>
                      </TableCell> */}
                      <TableCell>{report.createdBy || 'cw suite'}</TableCell>
                      <TableCell>{report.createdDate || '14/10/2025' }</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {report.report_def?.queryConfiguration?.length || 0} queries
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <div className="p-2 border rounded-md">
                              <MoreVertical className="w-4 h-4" />
                            </div>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end"  className="bg-white">
                            <DropdownMenuItem onClick={() => handleEditReport(report) }>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDuplicateReport(report)}>
                              <Copy className="w-4 h-4 mr-2" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDeleteReport(report.reportId)}
                              className="text-red-600"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bulk Actions Dialog */}
      <Dialog open={showBulkActions} onOpenChange={setShowBulkActions}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Actions</DialogTitle>
            <DialogDescription>Perform actions on {selectedReports.length} selected reports</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Button onClick={handleBulkPublish} className="w-full">
              <Upload className="w-4 h-4 mr-2" />
              Publish Selected Reports
            </Button>
            <Button variant="outline" className="w-full bg-transparent">
              <Download className="w-4 h-4 mr-2" />
              Export Selected Reports
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
