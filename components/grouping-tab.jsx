"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ChevronDown, ChevronUp, Plus, Trash2, MoveUp, MoveDown, Layers, Edit } from "lucide-react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export default function GroupingTab({ reportConfig, setReportConfig }) {
    const [activeQueryId, setActiveQueryId] = useState("")
    const [isOpen, setIsOpen] = useState({})
    const [availableFields, setAvailableFields] = useState([])
    const [showColumnGroupDialog, setShowColumnGroupDialog] = useState(false)
    const [editingColumnGroup, setEditingColumnGroup] = useState(null)
    const [selectedQueryForColumnGroup, setSelectedQueryForColumnGroup] = useState("")

    // Migration function to convert report-level grouping to query-level grouping
    const migrateGroupingToQueryLevel = (reportConfig) => {
        // Check if we have old report-level grouping that needs migration
        if (reportConfig.report_def.groupingConfiguration && reportConfig.report_def.groupingConfiguration.perQuery) {
            // This is the old structure with perQuery array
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
            const { groupingConfiguration, ...restConfig } = reportConfig.report_def
            return {
                ...restConfig,
                queryConfiguration: updatedQueries,
            }
        }

        // Check if we have old report-level grouping without perQuery (even older structure)
        if (
            reportConfig.report_def.groupingConfiguration &&
            !reportConfig.report_def.groupingConfiguration.perQuery &&
            reportConfig.report_def.groupingConfiguration.levels
        ) {
            const oldGroupingConfig = reportConfig.report_def.groupingConfiguration

            // Apply the same grouping to all queries (fallback behavior)
            const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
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
            const { groupingConfiguration, ...restConfig } = reportConfig.report_def
            return {
                ...restConfig,
                queryConfiguration: updatedQueries,
            }
        }

        return reportConfig
    }

    // Initialize grouping configuration and convert from report-level to query-level structure
    useEffect(() => {
        if (!reportConfig.report_def.queryConfiguration || reportConfig.report_def.queryConfiguration.length === 0) {
            return
        }

        // Migrate old grouping structure if needed
        const migratedConfig = migrateGroupingToQueryLevel(reportConfig)
        if (migratedConfig !== reportConfig) {
            setReportConfig(migratedConfig)
            return // Exit early, the effect will run again with migrated config
        }

        // Set the first query as active by default
        if (!activeQueryId && reportConfig.report_def.queryConfiguration.length > 0) {
            setActiveQueryId(reportConfig.report_def.queryConfiguration[0].id)
        }

        // Ensure all queries have grouping configuration and column groups
        let needsUpdate = false
        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            const updatedQuery = { ...query }

            if (!updatedQuery.groupingConfiguration) {
                // Initialize grouping configuration for this query
                needsUpdate = true
                updatedQuery.groupingConfiguration = {
                    enabled: false,
                    levels: [],
                    showSubtotals: true,
                    showGrandTotal: true,
                    drillDownPath: [],
                }
            }

            // Initialize column groups if not present
            if (!updatedQuery.columnGroups) {
                needsUpdate = true
                updatedQuery.columnGroups = []
            }

            return updatedQuery
        })

        if (needsUpdate) {
            setReportConfig((prev) => ({
                ...prev,
                report_def: {
                    ...prev.report_def,
                    queryConfiguration: updatedQueries,
                }
            }))
        }

        // Initialize isOpen state for all queries
        const openState = {}
        reportConfig.report_def.queryConfiguration.forEach((query) => {
            openState[query.id] = true
        })
        setIsOpen(openState)

        // Update available fields for the active query
        updateAvailableFields(activeQueryId)
    }, [reportConfig, activeQueryId, setReportConfig])

    const updateAvailableFields = (queryId) => {
        if (!queryId) return

        const query = reportConfig.report_def.queryConfiguration.find((q) => q.id === queryId)
        if (query) {
            const fields = query.outputFields
                .filter((field) => field.isactive === "Y")
                .map((field) => ({
                    id: field.id,
                    fieldName: field.fieldName,
                    displayName: field.displayName,
                    type: field.type,
                }))
            setAvailableFields(fields)
        }
    }

    const handleQueryChange = (queryId) => {
        setActiveQueryId(queryId)
        updateAvailableFields(queryId)
    }

    const toggleQueryGroupingEnabled = (queryId, enabled) => {
        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            if (query.id === queryId) {
                return {
                    ...query,
                    groupingConfiguration: {
                        ...query.groupingConfiguration,
                        enabled,
                    },
                }
            }
            return query
        })

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
            }
        }))
    }

    const toggleQuerySubtotals = (queryId, showSubtotals) => {
        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            if (query.id === queryId) {
                return {
                    ...query,
                    groupingConfiguration: {
                        ...query.groupingConfiguration,
                        showSubtotals,
                    },
                }
            }
            return query
        })

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
            }
        }))
    }

    const toggleQueryGrandTotal = (queryId, showGrandTotal) => {
        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            if (query.id === queryId) {
                return {
                    ...query,
                    groupingConfiguration: {
                        ...query.groupingConfiguration,
                        showGrandTotal,
                    },
                }
            }
            return query
        })

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
            }
        }))
    }

    const addGroupingLevel = (queryId) => {
        if (!queryId) return

        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            if (query.id === queryId) {
                const newLevel = {
                    id: `group_${queryId}_level${(query.groupingConfiguration.levels?.length || 0) + 1}`,
                    fieldName: "",
                    displayName: "",
                    level: (query.groupingConfiguration.levels?.length || 0) + 1,
                    sortOrder: "ASC",
                    showSubtotal: true,
                    summaryFields: [],
                }
                return {
                    ...query,
                    groupingConfiguration: {
                        ...query.groupingConfiguration,
                        levels: [...(query.groupingConfiguration.levels || []), newLevel],
                    },
                }
            }
            return query
        })

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
            }
        }))
    }

    const removeGroupingLevel = (queryId, levelIndex) => {
        if (!queryId) return

        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            if (query.id === queryId) {
                const updatedLevels = query.groupingConfiguration.levels.filter((_, index) => index !== levelIndex)
                // Renumber levels
                updatedLevels.forEach((level, idx) => {
                    level.level = idx + 1
                })
                return {
                    ...query,
                    groupingConfiguration: {
                        ...query.groupingConfiguration,
                        levels: updatedLevels,
                    },
                }
            }
            return query
        })

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
            }
        }))
    }

    const updateGroupingLevel = (queryId, levelIndex, field, value) => {
        if (!queryId) return

        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            if (query.id === queryId) {
                const updatedLevels = [...query.groupingConfiguration.levels]

                if (field === "fieldName") {
                    // When field name changes, also update display name
                    const selectedField = availableFields.find((f) => f.fieldName === value)
                    updatedLevels[levelIndex] = {
                        ...updatedLevels[levelIndex],
                        fieldName: value,
                        displayName: selectedField ? selectedField.displayName : value,
                    }
                } else {
                    updatedLevels[levelIndex] = {
                        ...updatedLevels[levelIndex],
                        [field]: value,
                    }
                }

                return {
                    ...query,
                    groupingConfiguration: {
                        ...query.groupingConfiguration,
                        levels: updatedLevels,
                    },
                }
            }
            return query
        })

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
            }
        }))
    }

    const toggleSummaryField = (queryId, levelIndex, fieldName) => {
        if (!queryId) return

        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            if (query.id === queryId) {
                const updatedLevels = [...query.groupingConfiguration.levels]
                const level = updatedLevels[levelIndex]

                const summaryFields = [...(level.summaryFields || [])]
                const fieldIndex = summaryFields.indexOf(fieldName)

                if (fieldIndex >= 0) {
                    summaryFields.splice(fieldIndex, 1)
                } else {
                    summaryFields.push(fieldName)
                }

                updatedLevels[levelIndex] = {
                    ...level,
                    summaryFields,
                }

                return {
                    ...query,
                    groupingConfiguration: {
                        ...query.groupingConfiguration,
                        levels: updatedLevels,
                    },
                }
            }
            return query
        })

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
            }
        }))
    }

    const moveGroupingLevel = (queryId, levelIndex, direction) => {
        if (!queryId) return
        if (direction !== "up" && direction !== "down") return

        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            if (query.id === queryId) {
                const updatedLevels = [...query.groupingConfiguration.levels]

                if (direction === "up" && levelIndex > 0) {
                    // Swap with previous level
                    const temp = updatedLevels[levelIndex]
                    updatedLevels[levelIndex] = updatedLevels[levelIndex - 1]
                    updatedLevels[levelIndex - 1] = temp
                } else if (direction === "down" && levelIndex < updatedLevels.length - 1) {
                    // Swap with next level
                    const temp = updatedLevels[levelIndex]
                    updatedLevels[levelIndex] = updatedLevels[levelIndex + 1]
                    updatedLevels[levelIndex + 1] = temp
                }

                // Renumber levels
                updatedLevels.forEach((level, idx) => {
                    level.level = idx + 1
                })

                return {
                    ...query,
                    groupingConfiguration: {
                        ...query.groupingConfiguration,
                        levels: updatedLevels,
                    },
                }
            }
            return query
        })

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
            }
        }))
    }

    const getNumericFields = (queryId) => {
        if (!queryId) return []

        const query = reportConfig.report_def.queryConfiguration.find((q) => q.id === queryId)
        if (!query) return []

        return query.outputFields
            .filter((field) => field.isactive === "Y" && field.type === "Numeric")
            .map((field) => ({
                id: field.id,
                fieldName: field.fieldName,
                displayName: field.displayName,
            }))
    }

    const getQueryName = (queryId) => {
        const query = reportConfig.report_def.queryConfiguration.find((q) => q.id === queryId)
        return query ? query.name : `Query ${queryId}`
    }

    const toggleQueryCollapse = (queryId) => {
        setIsOpen({
            ...isOpen,
            [queryId]: !isOpen[queryId],
        })
    }

    // Column Group Functions
    const handleAddColumnGroup = (queryId) => {
        setSelectedQueryForColumnGroup(queryId)
        setEditingColumnGroup({
            id: `colgroup_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: "",
            displayName: "",
            columns: [],
            sequence: 1,
            isCollapsible: true,
            isCollapsed: false,
        })
        setShowColumnGroupDialog(true)
    }

    const handleEditColumnGroup = (queryId, columnGroup) => {
        setSelectedQueryForColumnGroup(queryId)
        setEditingColumnGroup(columnGroup)
        setShowColumnGroupDialog(true)
    }

    const handleSaveColumnGroup = () => {
        if (!editingColumnGroup.name || !editingColumnGroup.displayName) {
            return
        }

        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            if (query.id === selectedQueryForColumnGroup) {
                const updatedColumnGroups = [...(query.columnGroups || [])]
                const existingIndex = updatedColumnGroups.findIndex((cg) => cg.id === editingColumnGroup.id)

                if (existingIndex >= 0) {
                    updatedColumnGroups[existingIndex] = editingColumnGroup
                } else {
                    updatedColumnGroups.push(editingColumnGroup)
                }

                return {
                    ...query,
                    columnGroups: updatedColumnGroups,
                }
            }
            return query
        })

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
            }
        }))

        setShowColumnGroupDialog(false)
        setEditingColumnGroup(null)
        setSelectedQueryForColumnGroup("")
    }

    const handleDeleteColumnGroup = (queryId, columnGroupId) => {
        const updatedQueries = reportConfig.report_def.queryConfiguration.map((query) => {
            if (query.id === queryId) {
                const updatedColumnGroups = (query.columnGroups || []).filter((cg) => cg.id !== columnGroupId)
                return {
                    ...query,
                    columnGroups: updatedColumnGroups,
                }
            }
            return query
        })

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
            }
        }))
    }

    const handleColumnGroupChange = (field, value) => {
        setEditingColumnGroup((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    const toggleColumnInGroup = (fieldName) => {
        const currentColumns = editingColumnGroup.columns || []
        const isSelected = currentColumns.includes(fieldName)

        if (isSelected) {
            handleColumnGroupChange(
                "columns",
                currentColumns.filter((col) => col !== fieldName),
            )
        } else {
            handleColumnGroupChange("columns", [...currentColumns, fieldName])
        }
    }

    const getAvailableColumnsForQuery = (queryId) => {
        const query = reportConfig.report_def.queryConfiguration.find((q) => q.id === queryId)
        if (!query) return []

        return query.outputFields
            .filter((field) => field.isactive === "Y")
            .map((field) => ({
                id: field.id,
                fieldName: field.fieldName,
                displayName: field.displayName,
                type: field.type,
            }))
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-xl">Grouping Configuration</CardTitle>
                    <CardDescription>Configure how data should be grouped and summarized for each query</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-sm text-muted-foreground mb-4">
                        Each query can have its own grouping configuration and column groupings. Configure grouping levels,
                        subtotals, summary fields, and column groups per query.
                    </div>

                    {/* Query Selection */}
                    {reportConfig.report_def.queryConfiguration.length > 1 && (
                        <div className="flex items-center gap-4 mb-6">
                            <Label>Active Query:</Label>
                            <Select value={activeQueryId} onValueChange={handleQueryChange}>
                                <SelectTrigger className="w-[250px]">
                                    <SelectValue placeholder="Select a query" />
                                </SelectTrigger>
                                <SelectContent className="bg-white">
                                    {reportConfig.report_def.queryConfiguration.map((query) => (
                                        <SelectItem key={query.id} value={query.id}>
                                            {query.name || `Query ${query.id}`}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Query-specific grouping configuration */}
            <div className="space-y-4">
                {reportConfig.report_def.queryConfiguration.map((query) => (
                    <Collapsible
                        key={query.id}
                        open={isOpen[query.id]}
                        onOpenChange={() => toggleQueryCollapse(query.id)}
                        className={activeQueryId === query.id ? "block" : "hidden"}
                    >
                        <Card>
                            <CollapsibleTrigger asChild>
                                <CardHeader className="cursor-pointer">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-lg">{query.name || `Query ${query.id}`}</CardTitle>
                                        <div className="flex items-center">
                                            <Badge variant="outline" className="mr-2">
                                                {query.groupingConfiguration?.levels?.length || 0} Group Levels
                                            </Badge>
                                            <Badge variant="outline" className="mr-2">
                                                {query.columnGroups?.length || 0} Column Groups
                                            </Badge>
                                            <Badge variant={query.groupingConfiguration?.enabled ? "default" : "secondary"} className="mr-2">
                                                {query.groupingConfiguration?.enabled ? "Enabled" : "Disabled"}
                                            </Badge>
                                            {isOpen[query.id] ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                        </div>
                                    </div>
                                    <CardDescription>
                                        {query.description || "Configure grouping levels and column groups for this query"}
                                    </CardDescription>
                                </CardHeader>
                            </CollapsibleTrigger>

                            <CollapsibleContent>
                                <CardContent>
                                    <div className="space-y-6">
                                        {/* Enable/Disable Grouping */}
                                        <div className="space-y-4">
                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={`enable-grouping-${query.id}`}
                                                    checked={query.groupingConfiguration?.enabled || false}
                                                    onCheckedChange={(checked) => toggleQueryGroupingEnabled(query.id, checked)}
                                                />
                                                <Label htmlFor={`enable-grouping-${query.id}`}>Enable Grouping for this Query</Label>
                                            </div>

                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={`show-subtotals-${query.id}`}
                                                    checked={query.groupingConfiguration?.showSubtotals || false}
                                                    onCheckedChange={(checked) => toggleQuerySubtotals(query.id, checked)}
                                                    disabled={!query.groupingConfiguration?.enabled}
                                                />
                                                <Label htmlFor={`show-subtotals-${query.id}`}>Show Subtotals</Label>
                                            </div>

                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={`show-grand-total-${query.id}`}
                                                    checked={query.groupingConfiguration?.showGrandTotal || false}
                                                    onCheckedChange={(checked) => toggleQueryGrandTotal(query.id, checked)}
                                                    disabled={!query.groupingConfiguration?.enabled}
                                                />
                                                <Label htmlFor={`show-grand-total-${query.id}`}>Show Grand Total</Label>
                                            </div>
                                        </div>

                                        {/* Column Groups Section */}
                                        <div className="space-y-4 p-4 border rounded-lg bg-blue-50">
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <h4 className="text-sm font-medium flex items-center gap-2">
                                                        <Layers className="w-4 h-4" />
                                                        Column Groups
                                                    </h4>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        Group related columns under headings for better organization
                                                    </p>
                                                </div>
                                                <Button variant="outline" size="sm" onClick={() => handleAddColumnGroup(query.id)}>
                                                    <Plus className="h-4 w-4 mr-1" /> Add Column Group
                                                </Button>
                                            </div>

                                            {!query.columnGroups || query.columnGroups.length === 0 ? (
                                                <div className="text-center py-4 text-muted-foreground text-sm border rounded-md bg-white">
                                                    No column groups defined. Click "Add Column Group" to create one.
                                                </div>
                                            ) : (
                                                <div className="space-y-3">
                                                    {query.columnGroups.map((columnGroup) => (
                                                        <Card key={columnGroup.id} className="border border-blue-200 bg-white">
                                                            <CardHeader className="pb-2">
                                                                <div className="flex justify-between items-center">
                                                                    <div>
                                                                        <CardTitle className="text-sm">{columnGroup.displayName}</CardTitle>
                                                                        <div className="text-xs text-muted-foreground">
                                                                            {columnGroup.columns?.length || 0} columns
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex items-center space-x-1">
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleEditColumnGroup(query.id, columnGroup)}
                                                                        >
                                                                            <Edit className="h-4 w-4" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleDeleteColumnGroup(query.id, columnGroup.id)}
                                                                        >
                                                                            <Trash2 className="h-4 w-4 text-red-500" />
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            </CardHeader>
                                                            <CardContent className="pt-0">
                                                                <div className="flex flex-wrap gap-1">
                                                                    {columnGroup.columns?.map((columnName) => {
                                                                        const field = query.outputFields?.find((f) => f.fieldName === columnName)
                                                                        return (
                                                                            <Badge key={columnName} variant="secondary" className="text-xs">
                                                                                {field?.displayName || columnName}
                                                                            </Badge>
                                                                        )
                                                                    })}
                                                                    {(!columnGroup.columns || columnGroup.columns.length === 0) && (
                                                                        <span className="text-xs text-muted-foreground">No columns assigned</span>
                                                                    )}
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {/* Grouping Levels */}
                                        {query.groupingConfiguration?.enabled && (
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center">
                                                    <h4 className="text-sm font-medium">Grouping Levels</h4>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => addGroupingLevel(query.id)}
                                                        disabled={!query.groupingConfiguration?.enabled}
                                                    >
                                                        <Plus className="h-4 w-4 mr-1" /> Add Level
                                                    </Button>
                                                </div>

                                                {!query.groupingConfiguration?.levels || query.groupingConfiguration.levels.length === 0 ? (
                                                    <div className="text-center py-8 text-muted-foreground border rounded-md">
                                                        No grouping levels defined. Click "Add Level" to create one.
                                                    </div>
                                                ) : (
                                                    <div className="space-y-6">
                                                        {query.groupingConfiguration.levels.map((level, index) => (
                                                            <Card key={level.id || index} className="border border-gray-200">
                                                                <CardHeader className="pb-2">
                                                                    <div className="flex justify-between items-center">
                                                                        <CardTitle className="text-sm">
                                                                            Level {level.level}: {level.displayName || "Select a field"}
                                                                        </CardTitle>
                                                                        <div className="flex items-center space-x-1">
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                onClick={() => moveGroupingLevel(query.id, index, "up")}
                                                                                disabled={index === 0}
                                                                            >
                                                                                <MoveUp className="h-4 w-4" />
                                                                            </Button>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                onClick={() => moveGroupingLevel(query.id, index, "down")}
                                                                                disabled={index === query.groupingConfiguration.levels.length - 1}
                                                                            >
                                                                                <MoveDown className="h-4 w-4" />
                                                                            </Button>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                onClick={() => removeGroupingLevel(query.id, index)}
                                                                            >
                                                                                <Trash2 className="h-4 w-4 text-red-500" />
                                                                            </Button>
                                                                        </div>
                                                                    </div>
                                                                </CardHeader>
                                                                <CardContent>
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                        <div className="space-y-2">
                                                                            <Label htmlFor={`field-${query.id}-${index}`}>Group By Field</Label>
                                                                            <Select
                                                                                value={level.fieldName}
                                                                                onValueChange={(value) =>
                                                                                    updateGroupingLevel(query.id, index, "fieldName", value)
                                                                                }
                                                                            >
                                                                                <SelectTrigger id={`field-${query.id}-${index}`}>
                                                                                    <SelectValue placeholder="Select a field" />
                                                                                </SelectTrigger>
                                                                                <SelectContent className="bg-white">
                                                                                    {query.outputFields
                                                                                        ?.filter((field) => field.isactive === "Y")
                                                                                        .map((field) => (
                                                                                            <SelectItem key={field.id} value={field.fieldName}>
                                                                                                {field.displayName}
                                                                                            </SelectItem>
                                                                                        ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>

                                                                        <div className="space-y-2">
                                                                            <Label htmlFor={`sort-${query.id}-${index}`}>Sort Order</Label>
                                                                            <Select
                                                                                value={level.sortOrder}
                                                                                onValueChange={(value) =>
                                                                                    updateGroupingLevel(query.id, index, "sortOrder", value)
                                                                                }
                                                                            >
                                                                                <SelectTrigger id={`sort-${query.id}-${index}`}>
                                                                                    <SelectValue />
                                                                                </SelectTrigger>
                                                                                <SelectContent className="bg-white">
                                                                                    <SelectItem value="ASC">Ascending</SelectItem>
                                                                                    <SelectItem value="DESC">Descending</SelectItem>
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                    </div>

                                                                    <div className="mt-4">
                                                                        <div className="flex items-center space-x-2">
                                                                            <Checkbox
                                                                                id={`subtotal-${query.id}-${index}`}
                                                                                checked={level.showSubtotal}
                                                                                onCheckedChange={(checked) =>
                                                                                    updateGroupingLevel(query.id, index, "showSubtotal", checked)
                                                                                }
                                                                            />
                                                                            <Label htmlFor={`subtotal-${query.id}-${index}`}>Show Subtotals</Label>
                                                                        </div>
                                                                    </div>

                                                                    <div className="mt-4 space-y-2">
                                                                        <Label>Summary Fields</Label>
                                                                        <div className="border rounded-md p-2">
                                                                            <div className="grid grid-cols-2 gap-2">
                                                                                {getNumericFields(query.id).map((field) => (
                                                                                    <div key={field.id} className="flex items-center space-x-2">
                                                                                        <Checkbox
                                                                                            id={`summary-${query.id}-${index}-${field.fieldName}`}
                                                                                            checked={(level.summaryFields || []).includes(field.fieldName)}
                                                                                            onCheckedChange={() =>
                                                                                                toggleSummaryField(query.id, index, field.fieldName)
                                                                                            }
                                                                                        />
                                                                                        <Label htmlFor={`summary-${query.id}-${index}-${field.fieldName}`}>
                                                                                            {field.displayName}
                                                                                        </Label>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                            {getNumericFields(query.id).length === 0 && (
                                                                                <div className="text-center py-2 text-muted-foreground">
                                                                                    No numeric fields available for summary
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </CardContent>
                                                            </Card>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </CollapsibleContent>
                        </Card>
                    </Collapsible>
                ))}
            </div>

            {/* Column Group Dialog */}
            <Dialog open={showColumnGroupDialog} onOpenChange={setShowColumnGroupDialog}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
                    <DialogHeader>
                        <DialogTitle>{editingColumnGroup?.id ? "Edit Column Group" : "Add New Column Group"}</DialogTitle>
                        <DialogDescription>Configure column grouping for better report organization</DialogDescription>
                    </DialogHeader>
                    {editingColumnGroup && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Group Name *</Label>
                                    <Input
                                        value={editingColumnGroup.name}
                                        onChange={(e) => handleColumnGroupChange("name", e.target.value)}
                                        placeholder="Enter group name"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Display Name *</Label>
                                    <Input
                                        value={editingColumnGroup.displayName}
                                        onChange={(e) => handleColumnGroupChange("displayName", e.target.value)}
                                        placeholder="Enter display name"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Sequence</Label>
                                    <Input
                                        type="number"
                                        value={editingColumnGroup.sequence}
                                        onChange={(e) => handleColumnGroupChange("sequence", Number.parseInt(e.target.value))}
                                        placeholder="1"
                                    />
                                </div>
                                <div className="flex items-center space-x-2 pt-6">
                                    <Checkbox
                                        id="isCollapsible"
                                        checked={editingColumnGroup.isCollapsible}
                                        onCheckedChange={(checked) => handleColumnGroupChange("isCollapsible", checked)}
                                    />
                                    <Label htmlFor="isCollapsible">Collapsible Group</Label>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Select Columns</Label>
                                <div className="border rounded-md p-3 max-h-60 overflow-y-auto">
                                    <div className="grid grid-cols-2 gap-2">
                                        {getAvailableColumnsForQuery(selectedQueryForColumnGroup).map((field) => (
                                            <div key={field.id} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={`column-${field.fieldName}`}
                                                    checked={(editingColumnGroup.columns || []).includes(field.fieldName)}
                                                    onCheckedChange={() => toggleColumnInGroup(field.fieldName)}
                                                />
                                                <Label htmlFor={`column-${field.fieldName}`} className="text-sm">
                                                    {field.displayName}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                    {getAvailableColumnsForQuery(selectedQueryForColumnGroup).length === 0 && (
                                        <div className="text-center py-4 text-muted-foreground text-sm">
                                            No columns available for this query
                                        </div>
                                    )}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    Selected columns will be grouped under the "{editingColumnGroup.displayName}" heading
                                </div>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setShowColumnGroupDialog(false)}>
                                    Cancel
                                </Button>
                                <Button onClick={handleSaveColumnGroup}>Save Column Group</Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
