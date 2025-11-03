"use client"

import { useState, useEffect } from "react"
import { Plus, Edit, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { v4 as uuidv4 } from "uuid";

const QueriesTab = ({ reportConfig, setReportConfig }) => {
    const [editingQuery, setEditingQuery] = useState(null)
    const [showQueryDialog, setShowQueryDialog] = useState(false)
    const [editingField, setEditingField] = useState(null)
    const [showFieldDialog, setShowFieldDialog] = useState(false)
    const [listOptions, setListOptions] = useState([])
    const [loadingOptions, setLoadingOptions] = useState(false)

    // Migration function for queries and fields
    const migrateQueries = (queries) => {
        if (!Array.isArray(queries)) return queries

        let needsUpdate = false
        const migratedQueries = queries.map((query) => {
            const migratedQuery = { ...query }

            // Migrate query ID to string
            if (typeof migratedQuery.id === "number") {
                migratedQuery.id = `${migratedQuery.id}`
                needsUpdate = true
            } else if (!migratedQuery.id || typeof migratedQuery.id !== "string") {
                migratedQuery.id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
                needsUpdate = true
            }

            // Migrate sql to query field
            if (migratedQuery.sql && !migratedQuery.query) {
                migratedQuery.query = migratedQuery.sql
                delete migratedQuery.sql
                needsUpdate = true
            }

            // Add type field to query if missing
            if (!migratedQuery.hasOwnProperty("type")) {
                migratedQuery.type = "Y"
                needsUpdate = true
            }

            // Add isDrilldownQuery field if missing
            if (!migratedQuery.hasOwnProperty("isDrilldownQuery")) {
                migratedQuery.isDrilldownQuery = "N"
                needsUpdate = true
            }

            // Migrate output fields
            if (Array.isArray(migratedQuery.outputFields)) {
                const migratedFields = migratedQuery.outputFields.map((field) => {
                    const migratedField = { ...field }

                    // Migrate field ID to string
                    if (typeof migratedField.id === "number") {
                        migratedField.id = `${migratedField.id}`
                        needsUpdate = true
                    } else if (!migratedField.id || typeof migratedField.id !== "string") {
                        migratedField.id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
                        needsUpdate = true
                    }

                    // Migrate displayed to type
                    if (migratedField.hasOwnProperty("displayed") && !migratedField.hasOwnProperty("type")) {
                        migratedField.type = migratedField.displayed
                        delete migratedField.displayed
                        needsUpdate = true
                    }

                    // Migrate sequence to sequence_no
                    if (migratedField.hasOwnProperty("sequence") && !migratedField.hasOwnProperty("sequence_no")) {
                        migratedField.sequence_no = migratedField.sequence
                        delete migratedField.sequence
                        needsUpdate = true
                    }

                    return migratedField
                })
                migratedQuery.outputFields = migratedFields
            }

            return migratedQuery
        })

        if (needsUpdate) {
            console.log("Migrating queries and fields to string IDs and updated field names")
            return migratedQueries
        }

        return queries
    }

    // Auto-migrate existing queries when component loads
    useEffect(() => {
        if (reportConfig.report_def.queryConfiguration && Array.isArray(reportConfig.report_def.queryConfiguration)) {
            const migratedQueries = migrateQueries(reportConfig.report_def.queryConfiguration)
            if (migratedQueries !== reportConfig.report_def.queryConfiguration) {
                setReportConfig((prev) => ({
                    ...prev,
                    report_def: {
                        ...prev.report_def,
                        queryConfiguration: migratedQueries, 
                    },
                }));
            }
        }
    }, [reportConfig.queryConfiguration, setReportConfig])

    // Fetch list options from API
    const fetchListOptions = async () => {
        setLoadingOptions(true)
        try {
            // Replace with your actual API endpoint
            const response = await fetch("/api/list-options")
            if (response.ok) {
                const data = await response.json()
                // Assuming API returns array of objects with { value, label } or { id, name }
                // Adjust the mapping based on your API response structure
                const options = data.map((item) => ({
                    value: item.value || item.name || item.id,
                    label: item.label || item.name || item.value,
                }))
                setListOptions(options)
            } else {
                console.error("Failed to fetch list options")
                // Fallback to default options if API fails
                setListOptions([
                    { value: "Active", label: "Active" },
                    { value: "Inactive", label: "Inactive" },
                    { value: "Pending", label: "Pending" },
                    { value: "Yes", label: "Yes" },
                    { value: "No", label: "No" },
                ])
            }
        } catch (error) {
            console.error("Error fetching list options:", error)
            // Fallback to default options if API fails
            setListOptions([
                { value: "Active", label: "Active" },
                { value: "Inactive", label: "Inactive" },
                { value: "Pending", label: "Pending" },
                { value: "Yes", label: "Yes" },
                { value: "No", label: "No" },
            ])
        } finally {
            setLoadingOptions(false)
        }
    }

    // Load options when field dialog opens and type is List
    useEffect(() => {
        if (showFieldDialog && editingField?.type === "List") {
            fetchListOptions()
        }
    }, [showFieldDialog, editingField?.type])

    const extractFieldsFromSQL = (sql) => {
        if (!sql) return []

        try {
            // Simple regex to extract SELECT fields
            const selectMatch = sql.match(/select\s+(.*?)\s+from/is)
            if (!selectMatch) return []

            const selectClause = selectMatch[1]
            const fields = selectClause.split(",").map((field) => {
                const trimmed = field.trim()
                // Handle aliases (field as alias or field alias)
                const aliasMatch = trimmed.match(/(.+?)\s+as\s+(\w+)$/i) || trimmed.match(/(.+?)\s+(\w+)$/i)

                if (aliasMatch && aliasMatch[2] && !aliasMatch[2].toLowerCase().includes("over")) {
                    return aliasMatch[2].trim()
                }

                // Handle simple field names
                const simpleField = trimmed.split(".").pop().replace(/[^\w]/g, "")
                return simpleField || `field_${Date.now()}`
            })

            return fields.filter((field) => field && field.length > 0)
        } catch (error) {
            console.error("Error parsing SQL:", error)
            return []
        }
    }

    const handleAddQuery = () => {
        const newQuery = {
            id: uuidv4().replace(/-/g, ""),
            name: "",
            level: 1,
            description: "",
            query: "",
            type: "Y",
            isDrilldownQuery: "N",
            outputFields: [],
        }
        setEditingQuery(newQuery)
        setShowQueryDialog(true)
    }

    const handleEditQuery = (query) => {
        // Ensure migration during edit
        const queryToEdit = { ...query }
        if (queryToEdit.sql && !queryToEdit.query) {
            queryToEdit.query = queryToEdit.sql
            delete queryToEdit.sql
        }
        // Ensure type field exists
        if (!queryToEdit.hasOwnProperty("type")) {
            queryToEdit.type = "Y"
        }
        // Ensure isDrilldownQuery field exists
        if (!queryToEdit.hasOwnProperty("isDrilldownQuery")) {
            queryToEdit.isDrilldownQuery = "N"
        }
        setEditingQuery(queryToEdit)
        setShowQueryDialog(true)
    }

    const handleSaveQuery = () => {
        if (!editingQuery.name || !editingQuery.query) {
            return
        }

        // Ensure string ID
        const queryToSave = { ...editingQuery }
        if (typeof queryToSave.id === "number") {
            queryToSave.id = `${queryToSave.id}`
        }

        // Remove old sql field if it exists
        if (queryToSave.sql) {
            delete queryToSave.sql
        }

        // Ensure type field exists
        if (!queryToSave.hasOwnProperty("type")) {
            queryToSave.type = "Y"
        }

        // Ensure isDrilldownQuery field exists
        if (!queryToSave.hasOwnProperty("isDrilldownQuery")) {
            queryToSave.isDrilldownQuery = "N"
        }

        // Auto-generate output fields if SQL changed and no fields exist
        if (queryToSave.query && (!queryToSave.outputFields || queryToSave.outputFields.length === 0)) {
            const extractedFields = extractFieldsFromSQL(queryToSave.query)
            queryToSave.outputFields = extractedFields.map((fieldName, index) => ({
                id:uuidv4().replace(/-/g, ""),
                fieldName: fieldName,
                displayName: fieldName.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
                type: "String",
                type: "Y",
                sequence_no: (index + 1).toString(),
                groupLevel: 0,
                enableSummary: "N",
                enableNavigation: "N",
                navigationWindowName: null,
                navigationWindowId: null,
                navigationFieldName: null,
                navigationFieldId: null,
                gridLength: "10",
                enableDrillDown: "N",
                referenceName: null,
                referenceId: null,
                detailReportName: null,
                detailReportId: null,
            }))
        }

        const updatedQueries = [...(reportConfig.report_def.queryConfiguration || [])]
        const existingIndex = updatedQueries.findIndex((q) => q.id === queryToSave.id)

        if (existingIndex >= 0) {
            updatedQueries[existingIndex] = queryToSave
        } else {
            updatedQueries.push(queryToSave)
        }

        // Apply migration to ensure consistency
        const migratedQueries = migrateQueries(updatedQueries)

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
            ...prev.report_def,
            queryConfiguration: migratedQueries,
            }
        }))

        setShowQueryDialog(false)
        setEditingQuery(null)
    }

    const handleDeleteQuery = (queryId) => {
        const updatedQueries = (reportConfig.report_def.queryConfiguration || []).filter((q) => q.id !== queryId)
        setReportConfig((prev) => ({
            ...prev,
            report_def: {
            ...prev.report_def,
            queryConfiguration: updatedQueries,
            }
        }))
    }

    const handleQueryChange = (field, value) => {
        setEditingQuery((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    const handleAddField = (queryId) => {
        const newField = {
            id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            fieldName: "",
            displayName: "",
            type: "String",
            type: "Y",
            sequence_no: "1",
            groupLevel: 0,
            enableSummary: "N",
            enableNavigation: "N",
            navigationWindowName: null,
            navigationWindowId: null,
            navigationFieldName: null,
            navigationFieldId: null,
            gridLength: "10",
            selectValues: "",
            enableDrillDown: "N",
            referenceName: null,
            referenceId: null,
            detailReportName: null,
            detailReportId: null,
        }
        setEditingField({ ...newField, queryId })
        setShowFieldDialog(true)
    }

    const handleEditField = (field, queryId) => {
        // Ensure string ID during edit and migrate field names
        const fieldToEdit = { ...field }
        if (typeof fieldToEdit.id === "number") {
            fieldToEdit.id = `${fieldToEdit.id}`
        }

        // Migrate displayed to type
        if (fieldToEdit.hasOwnProperty("displayed") && !fieldToEdit.hasOwnProperty("type")) {
            fieldToEdit.type = fieldToEdit.displayed
            delete fieldToEdit.displayed
        }

        // Migrate sequence to sequence_no
        if (fieldToEdit.hasOwnProperty("sequence") && !fieldToEdit.hasOwnProperty("sequence_no")) {
            fieldToEdit.sequence_no = fieldToEdit.sequence
            delete fieldToEdit.sequence
        }

        setEditingField({ ...fieldToEdit, queryId })
        setShowFieldDialog(true)
    }

    const handleSaveField = () => {
        if (!editingField.fieldName || !editingField.displayName) {
            return
        }

        const updatedQueries = [...(reportConfig.report_def.queryConfiguration || [])]
        const queryIndex = updatedQueries.findIndex((q) => q.id === editingField.queryId)

        if (queryIndex >= 0) {
            const query = updatedQueries[queryIndex]
            const updatedFields = [...(query.outputFields || [])]
            const existingFieldIndex = updatedFields.findIndex((f) => f.id === editingField.id)

            const fieldToSave = { ...editingField }
            delete fieldToSave.queryId

            // Ensure string ID
            if (typeof fieldToSave.id === "number") {
                fieldToSave.id = `${fieldToSave.id}`
            }

            // Remove old field names if they exist
            if (fieldToSave.hasOwnProperty("displayed")) {
                delete fieldToSave.displayed
            }
            if (fieldToSave.hasOwnProperty("sequence")) {
                delete fieldToSave.sequence
            }

            if (existingFieldIndex >= 0) {
                updatedFields[existingFieldIndex] = fieldToSave
            } else {
                updatedFields.push(fieldToSave)
            }

            updatedQueries[queryIndex] = {
                ...query,
                outputFields: updatedFields,
            }

            // Apply migration to ensure consistency
            const migratedQueries = migrateQueries(updatedQueries)

            setReportConfig((prev) => ({
                ...prev,
                report_def: {
                ...prev.report_def,
                queryConfiguration: migratedQueries,
                }
            }))
        }

        setShowFieldDialog(false)
        setEditingField(null)
    }

    const handleDeleteField = (queryId, fieldId) => {
        const updatedQueries = [...(reportConfig.report_def.queryConfiguration || [])]
        const queryIndex = updatedQueries.findIndex((q) => q.id === queryId)

        if (queryIndex >= 0) {
            const query = updatedQueries[queryIndex]
            const updatedFields = (query.outputFields || []).filter((f) => f.id !== fieldId)

            updatedQueries[queryIndex] = {
                ...query,
                outputFields: updatedFields,
            }

            setReportConfig((prev) => ({
                ...prev,
                report_def: {
                ...prev.report_def,
                queryConfiguration: updatedQueries,
                }
            }))
        }
    }

    const handleFieldChange = (field, value) => {
        setEditingField((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    // Get drill-down queries for dropdown
    const getDrilldownQueries = () => {
        return (reportConfig.report_def.queryConfiguration || []).filter(
            (query) => query.isDrilldownQuery === "Y" && query.type === "Y",
        )
    }

    // Handle drill-down query selection
    const handleDrilldownQuerySelect = (queryId) => {
        const selectedQuery = (reportConfig.report_def.queryConfiguration || []).find((q) => q.id === queryId)
        if (selectedQuery) {
            handleFieldChange("detailReportName", selectedQuery.name)
            handleFieldChange("detailReportId", selectedQuery.id)
        }
    }

    // Helper functions for select options
    const getSelectOptions = () => {
        if (!editingField?.selectValues) return []
        return editingField.selectValues.split(",").filter((option) => option.trim() !== "")
    }

    const removeSelectOption = (optionToRemove) => {
        const currentOptions = getSelectOptions()
        const updatedOptions = currentOptions.filter((option) => option !== optionToRemove)
        handleFieldChange("selectValues", updatedOptions.join(","))
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    Queries Configuration
                    <Button onClick={handleAddQuery}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Query
                    </Button>
                </CardTitle>
                <CardDescription>Configure SQL queries and output fields for your report</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {!reportConfig.report_def.queryConfiguration || reportConfig.report_def.queryConfiguration.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        No queries configured. Click "Add Query" to get started.
                    </div>
                ) : (
                    reportConfig.report_def.queryConfiguration.map((query) => (
                        <Card key={query.id} className="border-l-4 border-l-blue-500">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="text-lg">{query.name}</CardTitle>
                                        <CardDescription>{query.description}</CardDescription>
                                        <div className="flex gap-2 mt-2">
                                            <Badge variant={query.type === "Y" ? "default" : "secondary"}>
                                                {query.type === "Y" ? "Active" : "Inactive"}
                                            </Badge>
                                            <Badge variant="outline">Level {query.level}</Badge>
                                            {query.isDrilldownQuery === "Y" && (
                                                <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                                                    Drill-down Query
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" onClick={() => handleEditQuery(query)}>
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => handleDeleteQuery(query.id)}>
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label className="text-sm font-medium">SQL Query</Label>
                                    <div className="mt-1 p-3 bg-gray-900 text-gray-100 rounded-md text-sm font-mono">
                                        <pre className="whitespace-pre-wrap">{query.query}</pre>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <Label className="text-sm font-medium">Output Fields ({query.outputFields?.length || 0})</Label>
                                        <Button variant="outline" size="sm" onClick={() => handleAddField(query.id)}>
                                            <Plus className="w-4 h-4 mr-2" />
                                            Add Field
                                        </Button>
                                    </div>

                                    {query.outputFields && query.outputFields.length > 0 ? (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Field Name</TableHead>
                                                    <TableHead>Display Name</TableHead>
                                                    <TableHead>Type</TableHead>
                                                    <TableHead>Active</TableHead>
                                                    <TableHead>Sequence</TableHead>
                                                    <TableHead>Navigation</TableHead>
                                                    <TableHead>Drill-down</TableHead>
                                                    <TableHead>Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {query.outputFields.map((field) => (
                                                    <TableRow key={field.id}>
                                                        <TableCell className="font-mono text-sm">{field.fieldName}</TableCell>
                                                        <TableCell>{field.displayName}</TableCell>
                                                        <TableCell>
                                                            <Badge variant="outline">{field.type}</Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant={field.type === "Y" ? "default" : "secondary"}>
                                                                {field.type === "Y" ? "Yes" : "No"}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant="outline">{field.sequence_no}</Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant={field.enableNavigation === "Y" ? "default" : "secondary"}>
                                                                {field.enableNavigation === "Y" ? "Enabled" : "Disabled"}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant={field.enableDrillDown === "Y" ? "default" : "secondary"}>
                                                                {field.enableDrillDown === "Y" ? "Enabled" : "Disabled"}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex gap-2">
                                                                <Button variant="ghost" size="sm" onClick={() => handleEditField(field, query.id)}>
                                                                    <Edit className="w-4 h-4" />
                                                                </Button>
                                                                <Button variant="ghost" size="sm" onClick={() => handleDeleteField(query.id, field.id)}>
                                                                    <Trash2 className="w-4 h-4" />
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    ) : (
                                        <div className="text-center py-4 text-muted-foreground text-sm">No output fields configured</div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}

                {/* Query Dialog */}
                <Dialog open={showQueryDialog} onOpenChange={setShowQueryDialog}>
                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
                        <DialogHeader>
                            <DialogTitle>{editingQuery?.id ? "Edit Query" : "Add New Query"}</DialogTitle>
                            <DialogDescription>Configure the SQL query and its properties</DialogDescription>
                        </DialogHeader>
                        {editingQuery && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Query Name *</Label>
                                        <Input
                                            value={editingQuery.name}
                                            onChange={(e) => handleQueryChange("name", e.target.value)}
                                            placeholder="Enter query name"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Level</Label>
                                        <Input
                                            type="number"
                                            value={editingQuery.level}
                                            onChange={(e) => handleQueryChange("level", Number.parseInt(e.target.value))}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Description</Label>
                                        <Input
                                            value={editingQuery.description}
                                            onChange={(e) => handleQueryChange("description", e.target.value)}
                                            placeholder="Enter query description"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Type</Label>
                                        <Select
                                            value={editingQuery.type}
                                            onValueChange={(value) => handleQueryChange("type", value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-white">
                                                <SelectItem value="table">Table</SelectItem>
                                                <SelectItem value="badge">Badge</SelectItem>
                                                {/* <SelectItem value="chart">Chart</SelectItem> */}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* <div className="space-y-4 p-4 border rounded-lg bg-purple-50">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-base font-medium">Drill-down Query Configuration</Label>
                                        <div className="flex items-center space-x-2">
                                            <Label htmlFor={`drilldown-query-${editingQuery?.id}`} className="text-sm">
                                                Is Drill-down Query
                                            </Label>
                                            <Switch
                                                id={`drilldown-query-${editingQuery?.id}`}
                                                checked={editingQuery?.isDrilldownQuery === "Y"}
                                                onCheckedChange={(checked) => handleQueryChange("isDrilldownQuery", checked ? "Y" : "N")}
                                            />
                                        </div>
                                    </div>
                                    {editingQuery?.isDrilldownQuery === "Y" && (
                                        <div className="text-sm text-muted-foreground">
                                            This query will be available as a drill-down option in output field configurations.
                                        </div>
                                    )}
                                </div> */}

                                <div className="space-y-2">
                                    <Label>SQL Query *</Label>
                                    <Textarea
                                        value={editingQuery.query}
                                        onChange={(e) => handleQueryChange("query", e.target.value)}
                                        placeholder="Enter your SQL query"
                                        rows={10}
                                        className="font-mono text-sm"
                                    />
                                </div>

                                <div className="flex justify-end gap-2">
                                    <Button variant="outline" onClick={() => setShowQueryDialog(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleSaveQuery}>Save Query</Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Field Dialog */}
                <Dialog open={showFieldDialog} onOpenChange={setShowFieldDialog}>
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
                        <DialogHeader>
                            <DialogTitle>{editingField?.id ? "Edit Field" : "Add New Field"}</DialogTitle>
                            <DialogDescription>Configure the output field properties</DialogDescription>
                        </DialogHeader>
                        {editingField && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Field Name *</Label>
                                        <Input
                                            value={editingField.fieldName}
                                            onChange={(e) => handleFieldChange("fieldName", e.target.value)}
                                            placeholder="Enter field name"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Display Name *</Label>
                                        <Input
                                            value={editingField.displayName}
                                            onChange={(e) => handleFieldChange("displayName", e.target.value)}
                                            placeholder="Enter display name"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label>Type</Label>
                                        <Select value={editingField.type} onValueChange={(value) => handleFieldChange("type", value)}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="String">String</SelectItem>
                                                <SelectItem value="Numeric">Numeric</SelectItem>
                                                <SelectItem value="Date">Date</SelectItem>
                                                <SelectItem value="Yes/No">Yes/No</SelectItem>
                                                <SelectItem value="List">List</SelectItem>
                                                <SelectItem value="Image">Image</SelectItem>
                                                <SelectItem value="Amount">Amount</SelectItem>
                                                <SelectItem value="WYSIWYG Editor">WYSIWYG Editor</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Active</Label>
                                        <Select
                                            value={editingField.type}
                                            onValueChange={(value) => handleFieldChange("type", value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Y">Yes</SelectItem>
                                                <SelectItem value="N">No</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Sequence No</Label>
                                        <Input
                                            value={editingField.sequence_no}
                                            onChange={(e) => handleFieldChange("sequence_no", e.target.value)}
                                            placeholder="1"
                                        />
                                    </div>
                                </div>

                                {/* Add Select Values field conditionally after the Type/Active/Sequence section */}
                                {editingField?.type === "List" && (
                                    <div className="space-y-2">
                                        <Label>Select Values</Label>
                                        <div className="space-y-2">
                                            <Select
                                                value=""
                                                onValueChange={(value) => {
                                                    if (value && !getSelectOptions().includes(value)) {
                                                        const currentOptions = getSelectOptions()
                                                        const updatedOptions = [...currentOptions, value]
                                                        handleFieldChange("selectValues", updatedOptions.join(","))
                                                    }
                                                }}
                                                disabled={loadingOptions}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue
                                                        placeholder={loadingOptions ? "Loading options..." : "Select an option to add"}
                                                    />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {listOptions.map((option) => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <div className="flex flex-wrap gap-2 min-h-[40px] p-2 border rounded-md bg-gray-50">
                                                {getSelectOptions().map((option, index) => (
                                                    <Badge key={index} variant="secondary" className="flex items-center gap-2">
                                                        {option}
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-4 w-4 p-0 hover:bg-red-100"
                                                            onClick={() => removeSelectOption(option)}
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                        </Button>
                                                    </Badge>
                                                ))}
                                                {getSelectOptions().length === 0 && (
                                                    <span className="text-sm text-muted-foreground">No options selected yet</span>
                                                )}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                Select options from the dropdown. They will be stored as comma-separated values.
                                            </div>
                                            {loadingOptions && <div className="text-sm text-blue-600">Loading options from API...</div>}
                                        </div>
                                    </div>
                                )}

                                {/* Conditional layout based on field type */}
                                {editingField?.type !== "List" && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Enable Summary</Label>
                                            <Select
                                                value={editingField.enableSummary}
                                                onValueChange={(value) => handleFieldChange("enableSummary", value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Y">Yes</SelectItem>
                                                    <SelectItem value="N">No</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Grid Length</Label>
                                            <Input
                                                value={editingField.gridLength}
                                                onChange={(e) => handleFieldChange("gridLength", e.target.value)}
                                                placeholder="10"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-base font-medium">Navigation Configuration</Label>
                                        <div className="flex items-center space-x-2">
                                            <Label htmlFor={`navigation-${editingField?.id}`} className="text-sm">
                                                Enable Navigation
                                            </Label>
                                            <Switch
                                                id={`navigation-${editingField?.id}`}
                                                checked={editingField?.enableNavigation === "Y"}
                                                onCheckedChange={(checked) => handleFieldChange("enableNavigation", checked ? "Y" : "N")}
                                            />
                                        </div>
                                    </div>

                                    {editingField?.enableNavigation === "Y" && (
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label>Navigation Window Name</Label>
                                                    <Input
                                                        value={editingField.navigationWindowName || ""}
                                                        onChange={(e) => handleFieldChange("navigationWindowName", e.target.value)}
                                                        placeholder="Enter window name"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Navigation Window ID</Label>
                                                    <Input
                                                        value={editingField.navigationWindowId || ""}
                                                        onChange={(e) => handleFieldChange("navigationWindowId", e.target.value)}
                                                        placeholder="Enter window ID"
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label>Navigation Field Name</Label>
                                                    <Input
                                                        value={editingField.navigationFieldName || ""}
                                                        onChange={(e) => handleFieldChange("navigationFieldName", e.target.value)}
                                                        placeholder="Enter field name for navigation"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Navigation Field ID</Label>
                                                    <Input
                                                        value={editingField.navigationFieldId || ""}
                                                        onChange={(e) => handleFieldChange("navigationFieldId", e.target.value)}
                                                        placeholder="Enter field ID for navigation"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-4 p-4 border rounded-lg bg-blue-50">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-base font-medium">Drill-down Configuration</Label>
                                        <div className="flex items-center space-x-2">
                                            <Label htmlFor={`drilldown-${editingField?.id}`} className="text-sm">
                                                Enable Drill-down
                                            </Label>
                                            <Switch
                                                id={`drilldown-${editingField?.id}`}
                                                checked={editingField?.enableDrillDown === "Y"}
                                                onCheckedChange={(checked) => handleFieldChange("enableDrillDown", checked ? "Y" : "N")}
                                            />
                                        </div>
                                    </div>

                                    {editingField?.enableDrillDown === "Y" && (
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label>Detail Report (Drill-down Query)</Label>
                                                    <Select value={editingField.detailReportId || ""} onValueChange={handleDrilldownQuerySelect}>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select drill-down query" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {getDrilldownQueries().map((query) => (
                                                                <SelectItem key={query.id} value={query.id}>
                                                                    {query.name}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    {getDrilldownQueries().length === 0 && (
                                                        <div className="text-sm text-muted-foreground mt-1">
                                                            No drill-down queries available. Create a query and mark it as "Drill-down Query" first.
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Detail Report ID (Auto-filled)</Label>
                                                    <Input
                                                        value={editingField.detailReportId || ""}
                                                        onChange={(e) => handleFieldChange("detailReportId", e.target.value)}
                                                        placeholder="Auto-filled when query selected"
                                                        disabled
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label>Detail Report Name (Auto-filled)</Label>
                                                    <Input
                                                        value={editingField.detailReportName || ""}
                                                        onChange={(e) => handleFieldChange("detailReportName", e.target.value)}
                                                        placeholder="Auto-filled when query selected"
                                                        disabled
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Reference Name</Label>
                                                    <Input
                                                        value={editingField.referenceName || ""}
                                                        onChange={(e) => handleFieldChange("referenceName", e.target.value)}
                                                        placeholder="Enter reference name"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Reference ID</Label>
                                                <Input
                                                    value={editingField.referenceId || ""}
                                                    onChange={(e) => handleFieldChange("referenceId", e.target.value)}
                                                    placeholder="Enter reference ID"
                                                />
                                            </div>

                                            {getDrilldownQueries().length === 0 && (
                                                <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded">
                                                    <strong>Note:</strong> No drill-down queries are available. Create a query and mark it as a
                                                    "Drill-down Query" to use it here.
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-end gap-2">
                                    <Button variant="outline" onClick={() => setShowFieldDialog(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleSaveField}>Save Field</Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    )
}

export default QueriesTab
