"use client"

import { Plus, Trash2, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useState } from "react"

export default function AdvancedSettingsTab({ reportConfig, setReportConfig }) {
  const handleSchedulingChange = (field, value) => {
    setReportConfig((prev) => ({
      ...prev,
       report_def: {
      ...prev.report_def,
      advancedSettings: {
        ...prev.advancedSettings,
        scheduling: {
          ...prev.advancedSettings.scheduling,
          [field]: value,
        },
      },
    },
    }))
  }

  const handleExportChange = (field, value) => {
    setReportConfig((prev) => ({
      ...prev,
       report_def: {
                    ...prev.report_def,
      advancedSettings: {
        ...prev.advancedSettings,
        export: {
          ...prev.advancedSettings.export,
          [field]: value,
        },
      },
    },
    }))
  }

  const handleNotificationChange = (field, value) => {
    setReportConfig((prev) => ({
      ...prev,
       report_def: {
                    ...prev.report_def,
      advancedSettings: {
        ...prev.advancedSettings,
        notifications: {
          ...prev.advancedSettings.notifications,
          [field]: value,
        },
      },
    },
    }))
  }

  const handlePivotChange = (field, value) => {
    setReportConfig((prev) => ({
      ...prev,
       report_def: {
                    ...prev.report_def,
      displayConfiguration: {
        ...prev.displayConfiguration,
        pivotConfig: {
          ...prev.displayConfiguration?.pivotConfig,
          [field]: value,
        },
      },
    }
    }))
  }

  const handleFormulaChange = (field, value) => {
    setReportConfig((prev) => ({
      ...prev,
       report_def: {
                    ...prev.report_def,
      displayConfiguration: {
        ...prev.displayConfiguration,
        pivotConfig: {
          ...prev.displayConfiguration?.pivotConfig,
          [field]: value,
        },
      },
    }
    }))
  }

  const addRecipient = (type) => {
    const email = prompt(`Enter email address for ${type}:`)
    if (email && email.includes("@")) {
      if (type === "scheduling") {
        const currentRecipients = reportConfig.report_def.advancedSettings?.scheduling?.recipients || []
        handleSchedulingChange("recipients", [...currentRecipients, email])
      } else if (type === "notifications") {
        const currentRecipients = reportConfig.report_def.advancedSettings?.notifications?.emailRecipients || []
        handleNotificationChange("emailRecipients", [...currentRecipients, email])
      }
    }
  }

  const removeRecipient = (type, email) => {
    if (type === "scheduling") {
      const currentRecipients = reportConfig.report_def.advancedSettings?.scheduling?.recipients || []
      handleSchedulingChange(
        "recipients",
        currentRecipients.filter((r) => r !== email),
      )
    } else if (type === "notifications") {
      const currentRecipients = reportConfig.report_def.advancedSettings?.notifications?.emailRecipients || []
      handleNotificationChange(
        "emailRecipients",
        currentRecipients.filter((r) => r !== email),
      )
    }
  }

  const toggleExportFormat = (format) => {
    const currentFormats = reportConfig.report_def.advancedSettings?.export?.formats || []
    const updatedFormats = currentFormats.includes(format)
      ? currentFormats.filter((f) => f !== format)
      : [...currentFormats, format]
    handleExportChange("formats", updatedFormats)
  }

  // Get all available output fields from all queries
  const getAvailableFields = () => {
    const fields = []
    if (reportConfig.report_def.queryConfiguration && Array.isArray(reportConfig.report_def.queryConfiguration)) {
      reportConfig.report_def.queryConfiguration.forEach((query) => {
        if (query.outputFields && Array.isArray(query.outputFields)) {
          query.outputFields.forEach((field) => {
            if (field.isactive === "Y") {
              fields.push({
                value: field.fieldName,
                label: `${field.displayName} (${field.fieldName})`,
                queryName: query.name,
              })
            }
          })
        }
      })
    }
    return fields
  }

  const availableFields = getAvailableFields()

  const addPivotField = (type, fieldName) => {
    if (!fieldName) return

    const currentFields = reportConfig.report_def.displayConfiguration?.pivotConfig?.[type] || []
    if (!currentFields.includes(fieldName)) {
      handlePivotChange(type, [...currentFields, fieldName])
    }
  }

  const removePivotField = (type, fieldName) => {
    const currentFields = reportConfig.report_def.displayConfiguration?.pivotConfig?.[type] || []
    handlePivotChange(
      type,
      currentFields.filter((f) => f !== fieldName),
    )
  }

  const addFormulaColumn = () => {
    const newFormula = {
      id: `formula_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: "",
      displayName: "",
      formula: "",
      operation: "add",
      fields: [],
      format: "number",
    }
    setEditingFormula(newFormula)
    setShowFormulaDialog(true)
  }

  const editFormulaColumn = (formula) => {
    setEditingFormula(formula)
    setShowFormulaDialog(true)
  }

  const saveFormulaColumn = () => {
    if (!editingFormula.name || !editingFormula.displayName || editingFormula.fields.length < 2) {
      return
    }

    const currentFormulas = reportConfig.report_def.displayConfiguration?.pivotConfig?.formulaColumns || []
    const existingIndex = currentFormulas.findIndex((f) => f.id === editingFormula.id)

    let updatedFormulas
    if (existingIndex >= 0) {
      updatedFormulas = [...currentFormulas]
      updatedFormulas[existingIndex] = editingFormula
    } else {
      updatedFormulas = [...currentFormulas, editingFormula]
    }

    handleFormulaChange("formulaColumns", updatedFormulas)
    setShowFormulaDialog(false)
    setEditingFormula(null)
  }

  const deleteFormulaColumn = (formulaId) => {
    const currentFormulas = reportConfig.report_def.displayConfiguration?.pivotConfig?.formulaColumns || []
    const updatedFormulas = currentFormulas.filter((f) => f.id !== formulaId)
    handleFormulaChange("formulaColumns", updatedFormulas)
  }

  const handleFormulaFieldChange = (field, value) => {
    setEditingFormula((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const addFormulaField = (fieldName) => {
    if (!fieldName || editingFormula.fields.includes(fieldName)) return

    setEditingFormula((prev) => ({
      ...prev,
      fields: [...prev.fields, fieldName],
    }))
  }

  const removeFormulaField = (fieldName) => {
    setEditingFormula((prev) => ({
      ...prev,
      fields: prev.fields.filter((f) => f !== fieldName),
    }))
  }

  const [editingFormula, setEditingFormula] = useState(null)
  const [showFormulaDialog, setShowFormulaDialog] = useState(false)

  return (
    <div className="space-y-6">
      {/* Scheduling Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Scheduling Configuration</CardTitle>
          <CardDescription>Configure automatic report generation and delivery</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="scheduling-enabled"
              checked={reportConfig.report_def.advancedSettings?.scheduling?.enabled === "Y"}
              onCheckedChange={(checked) => handleSchedulingChange("enabled", checked ? "Y" : "N")}
            />
            <Label htmlFor="scheduling-enabled">Enable Scheduling</Label>
          </div>

          {reportConfig.report_def.advancedSettings?.scheduling?.enabled === "Y" && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Frequency</Label>
                  <Select
                    value={reportConfig.report_def.advancedSettings?.scheduling?.frequency || "daily"}
                    onValueChange={(value) => handleSchedulingChange("frequency", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input
                    type="time"
                    value={reportConfig.report_def.advancedSettings?.scheduling?.time || "09:00"}
                    onChange={(e) => handleSchedulingChange("time", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Select
                    value={reportConfig.report_def.advancedSettings?.scheduling?.timezone || "UTC"}
                    onValueChange={(value) => handleSchedulingChange("timezone", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="America/New_York">Eastern Time</SelectItem>
                      <SelectItem value="America/Chicago">Central Time</SelectItem>
                      <SelectItem value="America/Denver">Mountain Time</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                      <SelectItem value="Europe/London">London</SelectItem>
                      <SelectItem value="Asia/Kolkata">India</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Format</Label>
                  <Select
                    value={reportConfig.report_def.advancedSettings?.scheduling?.format || "pdf"}
                    onValueChange={(value) => handleSchedulingChange("format", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="excel">Excel</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Recipients</Label>
                  <Button variant="outline" size="sm" onClick={() => addRecipient("scheduling")}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Recipient
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(reportConfig.report_def.advancedSettings?.scheduling?.recipients || []).map((email, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-2">
                      {email}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-4 w-4 p-0"
                        onClick={() => removeRecipient("scheduling", email)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
                {(!reportConfig.report_def.advancedSettings?.scheduling?.recipients ||
                  reportConfig.report_def.advancedSettings.scheduling.recipients.length === 0) && (
                  <p className="text-sm text-muted-foreground">No recipients configured</p>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Export Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Export Configuration</CardTitle>
          <CardDescription>Configure export options and formats</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <Label>Available Export Formats</Label>
            <div className="flex flex-wrap gap-4">
              {["pdf", "excel", "csv", "json", "xml"].map((format) => (
                <div key={format} className="flex items-center space-x-2">
                  <Switch
                    id={`format-${format}`}
                    checked={(reportConfig.report_def.advancedSettings?.export?.formats || []).includes(format)}
                    onCheckedChange={() => toggleExportFormat(format)}
                  />
                  <Label htmlFor={`format-${format}`} className="capitalize">
                    {format.toUpperCase()}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Default Export Format</Label>
            <Select
              value={reportConfig.report_def.advancedSettings?.export?.defaultFormat || "pdf"}
              onValueChange={(value) => handleExportChange("defaultFormat", value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="excel">Excel</SelectItem>
                <SelectItem value="csv">CSV</SelectItem>
                <SelectItem value="json">JSON</SelectItem>
                <SelectItem value="xml">XML</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-filters"
              checked={reportConfig.report_def.advancedSettings?.export?.includeFilters === "Y"}
              onCheckedChange={(checked) => handleExportChange("includeFilters", checked ? "Y" : "N")}
            />
            <Label htmlFor="include-filters">Include Filter Information in Export</Label>
          </div>
        </CardContent>
      </Card>

      {/* Notifications Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications Configuration</CardTitle>
          <CardDescription>Configure notification settings for report events</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="notify-completion"
                checked={reportConfig.report_def.advancedSettings?.notifications?.onCompletion === "Y"}
                onCheckedChange={(checked) => handleNotificationChange("onCompletion", checked ? "Y" : "N")}
              />
              <Label htmlFor="notify-completion">Notify on Report Completion</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="notify-error"
                checked={reportConfig.report_def.advancedSettings?.notifications?.onError === "Y"}
                onCheckedChange={(checked) => handleNotificationChange("onError", checked ? "Y" : "N")}
              />
              <Label htmlFor="notify-error">Notify on Report Error</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="notify-schedule"
                checked={reportConfig.report_def.advancedSettings?.notifications?.onSchedule === "Y"}
                onCheckedChange={(checked) => handleNotificationChange("onSchedule", checked ? "Y" : "N")}
              />
              <Label htmlFor="notify-schedule">Notify on Scheduled Report</Label>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Email Recipients</Label>
              <Button variant="outline" size="sm" onClick={() => addRecipient("notifications")}>
                <Plus className="w-4 h-4 mr-2" />
                Add Recipient
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(reportConfig.report_def.advancedSettings?.notifications?.emailRecipients || []).map((email, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-2">
                  {email}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0"
                    onClick={() => removeRecipient("notifications", email)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}
            </div>
            {(!reportConfig.report_def.advancedSettings?.notifications?.emailRecipients ||
              reportConfig.report_def.advancedSettings.notifications.emailRecipients.length === 0) && (
              <p className="text-sm text-muted-foreground">No email recipients configured</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pivot Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Pivot Configuration</CardTitle>
          <CardDescription>Configure pivot table settings for cross-tabulation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="pivot-enabled"
              checked={reportConfig.report_def.displayConfiguration?.pivotConfig?.enabled === "Y"}
              onCheckedChange={(checked) => handlePivotChange("enabled", checked ? "Y" : "N")}
            />
            <Label htmlFor="pivot-enabled">Enable Pivot Table</Label>
          </div>

          {reportConfig.report_def.displayConfiguration?.pivotConfig?.enabled === "Y" && (
            <div className="space-y-6">
              {availableFields.length === 0 && (
                <div className="text-center py-4 text-muted-foreground">
                  <p>No output fields available. Please configure queries first.</p>
                </div>
              )}

              {availableFields.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Row Fields */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">Row Fields</Label>
                      <Select onValueChange={(value) => addPivotField("rows", value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Add Field" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableFields
                            .filter(
                              (field) =>
                                !(reportConfig.report_def.displayConfiguration?.pivotConfig?.rows || []).includes(field.value),
                            )
                            .map((field) => (
                              <SelectItem key={field.value} value={field.value}>
                                {field.label}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      {(reportConfig.report_def.displayConfiguration?.pivotConfig?.rows || []).map((fieldName) => {
                        const field = availableFields.find((f) => f.value === fieldName)
                        return (
                          <div key={fieldName} className="flex items-center justify-between p-2 border rounded">
                            <span className="text-sm">{field?.label || fieldName}</span>
                            <Button variant="ghost" size="sm" onClick={() => removePivotField("rows", fieldName)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )
                      })}
                      {(!reportConfig.report_def.displayConfiguration?.pivotConfig?.rows ||
                        reportConfig.report_def.displayConfiguration.pivotConfig.rows.length === 0) && (
                        <p className="text-sm text-muted-foreground">No row fields configured</p>
                      )}
                    </div>
                  </div>

                  {/* Column Fields */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">Column Fields</Label>
                      <Select onValueChange={(value) => addPivotField("columns", value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Add Field" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableFields
                            .filter(
                              (field) =>
                                !(reportConfig.report_def.displayConfiguration?.pivotConfig?.columns || []).includes(field.value),
                            )
                            .map((field) => (
                              <SelectItem key={field.value} value={field.value}>
                                {field.label}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      {(reportConfig.report_def.displayConfiguration?.pivotConfig?.columns || []).map((fieldName) => {
                        const field = availableFields.find((f) => f.value === fieldName)
                        return (
                          <div key={fieldName} className="flex items-center justify-between p-2 border rounded">
                            <span className="text-sm">{field?.label || fieldName}</span>
                            <Button variant="ghost" size="sm" onClick={() => removePivotField("columns", fieldName)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )
                      })}
                      {(!reportConfig.report_def.displayConfiguration?.pivotConfig?.columns ||
                        reportConfig.report_def.displayConfiguration.pivotConfig.columns.length === 0) && (
                        <p className="text-sm text-muted-foreground">No column fields configured</p>
                      )}
                    </div>
                  </div>

                  {/* Value Fields */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">Value Fields</Label>
                      <Select onValueChange={(value) => addPivotField("values", value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Add Field" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableFields
                            .filter(
                              (field) =>
                                !(reportConfig.report_def.displayConfiguration?.pivotConfig?.values || []).includes(field.value),
                            )
                            .map((field) => (
                              <SelectItem key={field.value} value={field.value}>
                                {field.label}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      {(reportConfig.report_def.displayConfiguration?.pivotConfig?.values || []).map((fieldName) => {
                        const field = availableFields.find((f) => f.value === fieldName)
                        return (
                          <div key={fieldName} className="flex items-center justify-between p-2 border rounded">
                            <span className="text-sm">{field?.label || fieldName}</span>
                            <Button variant="ghost" size="sm" onClick={() => removePivotField("values", fieldName)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )
                      })}
                      {(!reportConfig.report_def.displayConfiguration?.pivotConfig?.values ||
                        reportConfig.report_def.displayConfiguration.pivotConfig.values.length === 0) && (
                        <p className="text-sm text-muted-foreground">No value fields configured</p>
                      )}
                    </div>
                  </div>

                  {/* Formula Columns */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">Formula Columns</Label>
                      <Button variant="outline" size="sm" onClick={addFormulaColumn}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Formula
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {(reportConfig.report_def.displayConfiguration?.pivotConfig?.formulaColumns || []).map((formula) => (
                        <div
                          key={formula.id}
                          className="flex items-center justify-between p-3 border rounded bg-green-50"
                        >
                          <div className="flex-1">
                            <div className="font-medium text-sm">{formula.displayName}</div>
                            <div className="text-xs text-muted-foreground">
                              {formula.operation.toUpperCase()}:{" "}
                              {formula.fields.join(
                                ` ${formula.operation === "add" ? "+" : formula.operation === "subtract" ? "-" : formula.operation === "multiply" ? "×" : "÷"} `,
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => editFormulaColumn(formula)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => deleteFormulaColumn(formula.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      {(!reportConfig.report_def.displayConfiguration?.pivotConfig?.formulaColumns ||
                        reportConfig.report_def.displayConfiguration.pivotConfig.formulaColumns.length === 0) && (
                        <p className="text-sm text-muted-foreground">No formula columns configured</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Current Configuration Summary */}
              {availableFields.length > 0 && (
                <div className="bg-gray-50 p-4 rounded">
                  <h4 className="font-medium mb-2">Current Pivot Configuration</h4>
                  <div className="text-sm space-y-1">
                    <div>
                      <strong>Rows:</strong>{" "}
                      {(reportConfig.report_def.displayConfiguration?.pivotConfig?.rows || []).join(", ") || "None"}
                    </div>
                    <div>
                      <strong>Columns:</strong>{" "}
                      {(reportConfig.report_def.displayConfiguration?.pivotConfig?.columns || []).join(", ") || "None"}
                    </div>
                    <div>
                      <strong>Values:</strong>{" "}
                      {(reportConfig.report_def.displayConfiguration?.pivotConfig?.values || []).join(", ") || "None"}
                    </div>
                    <div>
                      <strong>Formula Columns:</strong>{" "}
                      {(reportConfig.report_def.displayConfiguration?.pivotConfig?.formulaColumns || [])
                        .map((f) => f.displayName)
                        .join(", ") || "None"}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Formula Dialog */}
      <Dialog open={showFormulaDialog} onOpenChange={setShowFormulaDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>{editingFormula?.id ? "Edit Formula Column" : "Add Formula Column"}</DialogTitle>
            <DialogDescription>
              Create calculated columns using mathematical operations on existing fields
            </DialogDescription>
          </DialogHeader>
          {editingFormula && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Formula Name *</Label>
                  <Input
                    value={editingFormula.name}
                    onChange={(e) => handleFormulaFieldChange("name", e.target.value)}
                    placeholder="e.g., total_profit"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Display Name *</Label>
                  <Input
                    value={editingFormula.displayName}
                    onChange={(e) => handleFormulaFieldChange("displayName", e.target.value)}
                    placeholder="e.g., Total Profit"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Operation</Label>
                  <Select
                    value={editingFormula.operation}
                    onValueChange={(value) => handleFormulaFieldChange("operation", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="add">Addition (+)</SelectItem>
                      <SelectItem value="subtract">Subtraction (-)</SelectItem>
                      <SelectItem value="multiply">Multiplication (×)</SelectItem>
                      <SelectItem value="divide">Division (÷)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Format</Label>
                  <Select
                    value={editingFormula.format}
                    onValueChange={(value) => handleFormulaFieldChange("format", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="number">Number</SelectItem>
                      <SelectItem value="currency">Currency</SelectItem>
                      <SelectItem value="percentage">Percentage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Fields in Formula (minimum 2 required)</Label>
                  <Select onValueChange={addFormulaField}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Add Field" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableFields
                        .filter((field) => !editingFormula.fields.includes(field.value))
                        .map((field) => (
                          <SelectItem key={field.value} value={field.value}>
                            {field.label}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  {editingFormula.fields.map((fieldName, index) => {
                    const field = availableFields.find((f) => f.value === fieldName)
                    return (
                      <div key={fieldName} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{index + 1}</span>
                          <span className="text-sm">{field?.label || fieldName}</span>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => removeFormulaField(fieldName)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    )
                  })}
                  {editingFormula.fields.length === 0 && (
                    <p className="text-sm text-muted-foreground">No fields selected</p>
                  )}
                </div>

                {editingFormula.fields.length >= 2 && (
                  <div className="bg-blue-50 p-3 rounded">
                    <Label className="text-sm font-medium">Formula Preview:</Label>
                    <div className="text-sm font-mono mt-1">
                      {editingFormula.fields
                        .map((fieldName, index) => {
                          const field = availableFields.find((f) => f.value === fieldName)
                          const operator =
                            index < editingFormula.fields.length - 1
                              ? editingFormula.operation === "add"
                                ? " + "
                                : editingFormula.operation === "subtract"
                                  ? " - "
                                  : editingFormula.operation === "multiply"
                                    ? " × "
                                    : " ÷ "
                              : ""
                          return `${field?.label || fieldName}${operator}`
                        })
                        .join("")}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowFormulaDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={saveFormulaColumn}
                  disabled={!editingFormula.name || !editingFormula.displayName || editingFormula.fields.length < 2}
                >
                  Save Formula
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
