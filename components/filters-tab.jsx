"use client"

import { useEffect, useState, useMemo } from "react"
import { Plus, ChevronDown, ChevronRight, Edit, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"

const predefinedFilters = [
    {
        id: "filter_1753096423633_xlllem2ci",
        displayName: "Date",
        columnName: "DateRange",
        type: "DateRange",
        sequence: 0,
        mandatory: "Y",
        isactive: "Y",
        isForPrompting: "Y",
        fkTableId: null,
        fkTableName: null,
        fkIdentifierName: null,
        fkPrimarykeyName: null,
        whereclause: null,
        defaultValueExpression: "",
        selector_query: null,
        nt_reference_name: null,
        nt_reference_id: null,
        dependentId: null,
        dependentName: null,
    },
]

export default function FiltersTab({ reportConfig, setReportConfig }) {
    const [expandedRows, setExpandedRows] = useState(new Set())
    const [editingFilter, setEditingFilter] = useState(null)
    const [showAddDialog, setShowAddDialog] = useState(false)
    const [isLoadingTables, setIsLoadingTables] = useState(false)
    const [isLoadingColumns, setIsLoadingColumns] = useState(false)
    const [isLoadingListOptions, setIsLoadingListOptions] = useState(false)
    const [errorTables, setErrorTables] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [errorColumns, setErrorColumns] = useState(null)
    const [errorListOptions, setErrorListOptions] = useState(null)
    const [tables, setTables] = useState([])
    const [columns, setColumns] = useState([])
    const [listOptions, setListOptions] = useState([])
    const [searchTerm, setSearchTerm] = useState("")
    const [searchColumnTerm, setSearchColumnTerm] = useState("")
    const [searchListTerm, setSearchListTerm] = useState("")

    // Migration function to convert numeric IDs to string IDs and update field names
    const migrateFilters = (filters) => {
        if (!filters || !Array.isArray(filters)) return []

        return filters.map((filter) => {
            const migratedFilter = { ...filter }

            // Convert numeric ID to string ID
            if (typeof migratedFilter.id === "number") {
                migratedFilter.id = `filter_${migratedFilter.id}`
            } else if (!migratedFilter.id || typeof migratedFilter.id !== "string") {
                migratedFilter.id = `filter_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            }

            // Migrate field names
            if (migratedFilter.whereClause && !migratedFilter.whereclause) {
                migratedFilter.whereclause = migratedFilter.whereClause
                delete migratedFilter.whereClause
            }

            if (migratedFilter.selectorQuery && !migratedFilter.selector_query) {
                migratedFilter.selector_query = migratedFilter.selectorQuery
                delete migratedFilter.selectorQuery
            }

            // Ensure fkPrimarykeyName exists
            if (!migratedFilter.hasOwnProperty("fkPrimarykeyName")) {
                migratedFilter.fkPrimarykeyName = null
            }

            return migratedFilter
        })
    }

    // Apply migration when reportConfig changes
    useEffect(() => {
        if (reportConfig.report_def.filtersConfiguration && reportConfig.report_def.filtersConfiguration.length > 0) {
            const migratedFilters = migrateFilters(reportConfig.report_def.filtersConfiguration)

            // Check if migration is needed
            const needsMigration = reportConfig.report_def.filtersConfiguration.some(
                (filter, index) => JSON.stringify(filter) !== JSON.stringify(migratedFilters[index]),
            )

            if (needsMigration) {
                setReportConfig((prev) => ({
                    ...prev,
                    report_def: {
                        ...prev.report_def,
                        filtersConfiguration: migratedFilters,
                    },
                }))
            }
        }
    }, [reportConfig.report_def.filtersConfiguration, setReportConfig])

    // useEffect(() => {
    //     const fetchTables = async () => {
    //         setIsLoading(true)
    //         try {
    //             const response = await fetch("/api/reportDesign/getTables")
    //             if (!response.ok) {
    //                 throw new Error("Failed to fetch tables")
    //             }
    //             const data = await response.json()
    //             // Ensure data is an array
    //             const tableData = Array.isArray(data.data) ? data : data?.data || [] // Fallback to data.tables or empty array if data is not an array
    //             const parsedData = JSON.parse(tableData)
    //             setTables(parsedData)
    //         } catch (err) {
    //             setErrorTables(err.message)
    //             console.error("Error fetching tables:", err)
    //             setTables([]) // Set empty array on error to prevent map error
    //         } finally {
    //             setIsLoading(false)
    //         }
    //     }

    //     fetchTables()
    // }, [])

    // Fetch columns when fkTableName changes
    // useEffect(() => {
    //     const fetchColumns = async () => {
    //         // Check if editingFilter and fkTableName exist
    //         if (!editingFilter || !editingFilter.fkTableName) {
    //             setColumns([])
    //             return
    //         }

    //         const selectedTable = tables.find(
    //             (table) => (typeof table === "string" ? table : table.name) === editingFilter.fkTableName,
    //         )
    //         if (!selectedTable || !selectedTable.recordid) {
    //             setColumns([])
    //             return
    //         }
    //         const tableId = selectedTable.recordid
    //         console.log("tableId==========>", tableId)
    //         setIsLoadingColumns(true)
    //         try {
    //             const response = await fetch("/api/reportDesign/getColumns", {
    //                 method: "POST",
    //                 headers: {
    //                     "Content-Type": "application/json",
    //                 },
    //                 body: JSON.stringify({ tableId }), // ✅ pass in body
    //             })
    //             console.log("responsecolumn==========>", response)
    //             const result = await response.json()
    //             const colData = JSON.parse(result.data)[0].name
    //             console.log("result===========>", JSON.parse(colData))
    //             setColumns(JSON.parse(colData).columns)
    //         } catch (err) {
    //             setErrorColumns(err.message)
    //             console.error("Error fetching columns:", err)
    //             setColumns([])
    //         } finally {
    //             setIsLoadingColumns(false)
    //         }
    //     }

    //     fetchColumns()
    // }, [editingFilter])

    // Fetch list options when filter type is "List"
    // useEffect(() => {
    //     const fetchListOptions = async () => {
    //         if (!editingFilter || editingFilter.type !== "List") {
    //             setListOptions([])
    //             return
    //         }

    //         setIsLoadingListOptions(true)
    //         setErrorListOptions(null)

    //         try {
    //             const response = await fetch("/api/reportDesign/getListValues")
    //             if (!response.ok) {
    //                 throw new Error("Failed to fetch list options")
    //             }
    //             const data = await response.json()
    //             const parsedData = JSON.parse(data.data)
    //             // Handle different API response formats
    //             const formattedOptions = parsedData.map((item) => ({
    //                 value: item.recordid,
    //                 label: item.label || item.name || item.value,
    //                 name: item.name || item.label || item.value,
    //             }))

    //             setListOptions(formattedOptions)
    //         } catch (err) {
    //             setErrorListOptions(err.message)
    //             console.error("Error fetching list options:", err)
    //             // Fallback options
    //             setListOptions([
    //                 { value: "active", label: "Active", name: "Active" },
    //                 { value: "inactive", label: "Inactive", name: "Inactive" },
    //                 { value: "pending", label: "Pending", name: "Pending" },
    //                 { value: "yes", label: "Yes", name: "Yes" },
    //                 { value: "no", label: "No", name: "No" },
    //             ])
    //         } finally {
    //             setIsLoadingListOptions(false)
    //         }
    //     }

    //     fetchListOptions()
    // }, [editingFilter])

    const toggleRowExpansion = (filterId) => {
        const newExpanded = new Set(expandedRows)
        if (newExpanded.has(filterId)) {
            newExpanded.delete(filterId)
        } else {
            newExpanded.add(filterId)
        }
        setExpandedRows(newExpanded)
    }

    const handleAddFilter = () => {
        const newFilter = {
            id: `filter_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            displayName: "",
            columnName: "",
            type: "String",
            sequence: (reportConfig.report_def.filtersConfiguration?.length || 0) + 1,
            mandatory: "N",
            isactive: "Y",
            isForPrompting: "Y",
            fkTableId: null,
            fkTableName: null,
            fkIdentifierName: null,
            fkPrimarykeyName: null,
            whereclause: null,
            defaultValueExpression: "",
            selector_query: null,
            nt_reference_name: null,
            nt_reference_id: null,
            dependentId: null,
            dependentName: null,
        }
        setEditingFilter(newFilter)
        setShowAddDialog(true)
    }

    const handleEditFilter = (filter) => {
        // Ensure the filter has a string ID and migrated field names
        const migratedFilter = {
            ...filter,
            id: typeof filter.id === "string" ? filter.id : `filter_${filter.id}`,
            whereclause: filter.whereclause || filter.whereClause || null,
            selector_query: filter.selector_query || filter.selectorQuery || null,
            fkPrimarykeyName: filter.fkPrimarykeyName || null,
        }

        // Remove old field names
        delete migratedFilter.whereClause
        delete migratedFilter.selectorQuery

        setEditingFilter(migratedFilter)
        setShowAddDialog(true)
    }

    const handleSaveFilter = () => {
        if (!editingFilter.displayName || !editingFilter.columnName) {
            return
        }

        // Ensure ID is string and migrate field names properly
        const filterToSave = {
            ...editingFilter,
            id: typeof editingFilter.id === "string" ? editingFilter.id : `filter_${editingFilter.id}`,
        }

        // Ensure old field names are completely removed and new ones are used
        delete filterToSave.whereClause
        delete filterToSave.selectorQuery

        // Ensure new field names exist (even if null)
        if (!filterToSave.hasOwnProperty("whereclause")) {
            filterToSave.whereclause = null
        }
        if (!filterToSave.hasOwnProperty("selector_query")) {
            filterToSave.selector_query = null
        }
        if (!filterToSave.hasOwnProperty("fkPrimarykeyName")) {
            filterToSave.fkPrimarykeyName = null
        }

        const updatedFilters = [...(reportConfig.report_def.filtersConfiguration || [])]
        const existingIndex = updatedFilters.findIndex((f) => f.id === filterToSave.id)

        if (existingIndex >= 0) {
            updatedFilters[existingIndex] = filterToSave
        } else {
            updatedFilters.push(filterToSave)
        }

        // Apply migration to all filters to ensure consistency
        const migratedFilters = migrateFilters(updatedFilters)

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                filtersConfiguration: migratedFilters,
            }
        }))

        setShowAddDialog(false)
        setEditingFilter(null)
    }

    const handleDeleteFilter = (filterId) => {
        const updatedFilters = (reportConfig.report_def.filtersConfiguration || []).filter((f) => f.id !== filterId)
        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                filtersConfiguration: updatedFilters,
            }
        }))
    }

    const handleFilterChange = (field, value) => {
        setEditingFilter((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    const handleListReferenceChange = (selectedValue) => {
        const selectedOption = listOptions.find((option) => option.value === selectedValue)

        setEditingFilter((prev) => ({
            ...prev,
            nt_reference_id: selectedValue,
            nt_reference_name: selectedOption ? selectedOption.name : null,
        }))
    }

    const handleAddPredefinedFilter = (predefinedFilterId) => {
        const predefinedFilter = predefinedFilters.find((f) => f.id === predefinedFilterId)
        if (!predefinedFilter) return

        // Check if filter already exists
        const existingFilter = (reportConfig.report_def.filtersConfiguration || []).find((f) => f.id === predefinedFilter.id)
        if (existingFilter) {
            alert("This filter is already added to the report.")
            return
        }

        // Create a copy of the predefined filter with updated sequence
        const newFilter = {
            ...predefinedFilter,
            sequence: (reportConfig.report_def.filtersConfiguration?.length || 0) + 1,
        }

        const updatedFilters = [...(reportConfig.report_def.filtersConfiguration || []), newFilter]
        const migratedFilters = migrateFilters(updatedFilters)

        setReportConfig((prev) => ({
            ...prev,
            report_def: {
                ...prev.report_def,
                filtersConfiguration: migratedFilters,
            }
        }))
    }

    const filteredColumns = columns.filter((column) =>
        column.columnname.toLowerCase().includes(searchColumnTerm.toLowerCase()),
    )

    const filteredTables = useMemo(() => {
        if (!searchTerm) return tables
        return tables.filter((table) =>
            (typeof table === "string" ? table : table.name).toLowerCase().includes(searchTerm.toLowerCase()),
        )
    }, [tables, searchTerm])

    const filteredListOptions = useMemo(() => {
        if (!searchListTerm) return listOptions
        return listOptions.filter(
            (option) =>
                option.label.toLowerCase().includes(searchListTerm.toLowerCase()) ||
                option.value.toLowerCase().includes(searchListTerm.toLowerCase()),
        )
    }, [listOptions, searchListTerm])

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    Filters Configuration
                    <div className="flex items-center gap-2">
                        <Select onValueChange={handleAddPredefinedFilter}>
                            <SelectTrigger className="w-[200px]">
                                <SelectValue placeholder="Add Predefined Filter" />
                            </SelectTrigger>
                            <SelectContent>
                                {predefinedFilters.map((filter) => {
                                    const isAlreadyAdded = (reportConfig.report_def.filtersConfiguration || []).some((f) => f.id === filter.id)
                                    return (
                                        <SelectItem key={filter.id} value={filter.id} disabled={isAlreadyAdded}>
                                            {filter.displayName} {isAlreadyAdded && "(Already Added)"}
                                        </SelectItem>
                                    )
                                })}
                            </SelectContent>
                        </Select>
                        <Button onClick={handleAddFilter}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Custom Filter
                        </Button>
                    </div>
                </CardTitle>
                <CardDescription>
                    Configure filters for your report. Use predefined filters or create custom ones.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {!reportConfig.report_def.filtersConfiguration || reportConfig.report_def.filtersConfiguration.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        No filters configured. Click "Add Filter" to get started.
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]"></TableHead>
                                <TableHead>Display Name</TableHead>
                                <TableHead>Column Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {reportConfig.report_def.filtersConfiguration.map((filter) => (
                                <>
                                    <TableRow key={filter.id}>
                                        <TableCell>
                                            <Button variant="ghost" size="sm" onClick={() => toggleRowExpansion(filter.id)}>
                                                {expandedRows.has(filter.id) ? (
                                                    <ChevronDown className="w-4 h-4" />
                                                ) : (
                                                    <ChevronRight className="w-4 h-4" />
                                                )}
                                            </Button>
                                        </TableCell>
                                        <TableCell className="font-medium">{filter.displayName}</TableCell>
                                        <TableCell>{filter.columnName}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{filter.type}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-1">
                                                <Badge variant={filter.mandatory === "Y" ? "destructive" : "secondary"}>
                                                    {filter.mandatory === "Y" ? "Required" : "Optional"}
                                                </Badge>
                                                <Badge variant={filter.isactive === "Y" ? "default" : "secondary"}>
                                                    {filter.isactive === "Y" ? "Active" : "Inactive"}
                                                </Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-2">
                                                <Button variant="ghost" size="sm" onClick={() => handleEditFilter(filter)}>
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button variant="ghost" size="sm" onClick={() => handleDeleteFilter(filter.id)}>
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                    {expandedRows.has(filter.id) && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="bg-muted/50">
                                                <div className="p-4 space-y-4">
                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                                        <div>
                                                            <strong>Filter ID:</strong> {filter.id}
                                                        </div>
                                                        <div>
                                                            <strong>Sequence:</strong> {filter.sequence}
                                                        </div>
                                                        <div>
                                                            <strong>For Prompting:</strong> {filter.isForPrompting}
                                                        </div>
                                                        <div>
                                                            <strong>FK Table:</strong> {filter.fkTableName || "N/A"}
                                                        </div>
                                                        <div>
                                                            <strong>FK Identifier:</strong> {filter.fkIdentifierName || "N/A"}
                                                        </div>
                                                        <div>
                                                            <strong>FK Primary Key:</strong> {filter.fkPrimarykeyName || "N/A"}
                                                        </div>
                                                        {filter.type === "List" && (
                                                            <>
                                                                <div>
                                                                    <strong>List Reference ID:</strong> {filter.nt_reference_id || "N/A"}
                                                                </div>
                                                                <div>
                                                                    <strong>List Reference Name:</strong> {filter.nt_reference_name || "N/A"}
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                    {(filter.whereclause || filter.whereClause) && (
                                                        <div>
                                                            <strong>Where Clause:</strong>
                                                            <pre className="mt-1 p-2 bg-gray-100 rounded text-xs">
                                                                {filter.whereclause || filter.whereClause}
                                                            </pre>
                                                        </div>
                                                    )}
                                                    {filter.defaultValueExpression && (
                                                        <div>
                                                            <strong>Default Value:</strong> {filter.defaultValueExpression}
                                                        </div>
                                                    )}
                                                    {(filter.selector_query || filter.selectorQuery) && (
                                                        <div>
                                                            <strong>Selector Query:</strong>
                                                            <pre className="mt-1 p-2 bg-gray-100 rounded text-xs">
                                                                {filter.selector_query || filter.selectorQuery}
                                                            </pre>
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </>
                            ))}
                        </TableBody>
                    </Table>
                )}

                {/* Add/Edit Filter Dialog */}
                <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
                        <DialogHeader>
                            <DialogTitle>{editingFilter?.id ? "Edit Filter" : "Add New Filter"}</DialogTitle>
                            <DialogDescription>Configure the filter properties</DialogDescription>
                        </DialogHeader>
                        {editingFilter && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Display Name *</Label>
                                        <Input
                                            value={editingFilter.displayName}
                                            onChange={(e) => handleFilterChange("displayName", e.target.value)}
                                            placeholder="Enter display name"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Column Name *</Label>
                                        <Input
                                            value={editingFilter.columnName}
                                            onChange={(e) => handleFilterChange("columnName", e.target.value)}
                                            placeholder="Enter column name"
                                        />
                                    </div>
                                </div>

                                <div className={`grid gap-4 ${editingFilter.type === "List" ? "grid-cols-3" : "grid-cols-2"}`}>
                                    <div className="space-y-2">
                                        <Label>Type</Label>
                                        <Select value={editingFilter.type} onValueChange={(value) => handleFilterChange("type", value)}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-white">
                                                <SelectItem value="Date">Date</SelectItem>
                                                <SelectItem value="Selector">Selector</SelectItem>
                                                <SelectItem value="MultiSelector">Multi Selector</SelectItem>
                                              
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {editingFilter.type === "List" && (
                                        <div className="space-y-2">
                                            <Label>List Reference *</Label>
                                            <Select
                                                value={editingFilter?.nt_reference_id || ""}
                                                onValueChange={handleListReferenceChange}
                                                disabled={isLoadingListOptions || errorListOptions}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue
                                                        placeholder={
                                                            isLoadingListOptions
                                                                ? "Loading options..."
                                                                : errorListOptions
                                                                    ? "Error loading options"
                                                                    : "Select an option"
                                                        }
                                                    />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <div className="px-2 py-1">
                                                        <Input
                                                            placeholder="Search options..."
                                                            value={searchListTerm}
                                                            onChange={(e) => setSearchListTerm(e.target.value)}
                                                            className="w-full"
                                                            onMouseDown={(e) => e.stopPropagation()}
                                                            onKeyDown={(e) => e.stopPropagation()}
                                                        />
                                                    </div>
                                                    {filteredListOptions.length > 0 ? (
                                                        filteredListOptions.map((option) => (
                                                            <SelectItem key={option.value} value={option.value}>
                                                                {option.label}
                                                            </SelectItem>
                                                        ))
                                                    ) : (
                                                        <div className="px-2 py-1 text-sm text-gray-500">
                                                            {searchListTerm ? "No matching options" : "No options available"}
                                                        </div>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            {errorListOptions && (
                                                <p className="text-sm text-red-500">Failed to load options. Using fallback values.</p>
                                            )}
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <Label>Sequence</Label>
                                        <Input
                                            type="number"
                                            value={editingFilter.sequence}
                                            onChange={(e) => handleFilterChange("sequence", Number.parseInt(e.target.value))}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="flex flex-col space-y-2">
                                        <Label>Mandatory</Label>
                                        <Switch
                                            checked={editingFilter.mandatory === "Y"}
                                            onCheckedChange={(checked) => handleFilterChange("mandatory", checked ? "Y" : "N")}
                                        />
                                    </div>
                                    {/* <div className="flex flex-col space-y-2">
                                        <Label>Active</Label>
                                        <Switch
                                            checked={editingFilter.isactive === "Y"}
                                            onCheckedChange={(checked) => handleFilterChange("isactive", checked ? "Y" : "N")}
                                        />
                                    </div>
                                    <div className="flex flex-col space-y-2">
                                        <Label>For Prompting</Label>
                                        <Switch
                                            checked={editingFilter.isForPrompting === "Y"}
                                            onCheckedChange={(checked) => handleFilterChange("isForPrompting", checked ? "Y" : "N")}
                                        />
                                    </div> */}
                                </div>

                                {/* FK Fields - Only show when type is NOT "List" */}
                                {/* {editingFilter.type !== "List" && (
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="space-y-2">
                                            <Label>FK Table</Label>
                                            <Select
                                                value={editingFilter?.fkTableName || ""}
                                                onValueChange={(value) => handleFilterChange("fkTableName", value)}
                                                disabled={isLoadingTables || errorTables || tables.length === 0}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue
                                                        placeholder={
                                                            isLoadingTables
                                                                ? "Loading..."
                                                                : errorTables
                                                                    ? "Error loading tables"
                                                                    : tables.length === 0
                                                                        ? "No tables available"
                                                                        : "Select a table"
                                                        }
                                                    />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <div className="px-2 py-1">
                                                        <Input
                                                            placeholder="Search tables..."
                                                            value={searchTerm}
                                                            onChange={(e) => setSearchTerm(e.target.value)}
                                                            className="w-full"
                                                            onMouseDown={(e) => e.stopPropagation()}
                                                            onKeyDown={(e) => e.stopPropagation()}
                                                        />
                                                    </div>
                                                    {filteredTables.length > 0 ? (
                                                        filteredTables.map((table) => (
                                                            <SelectItem
                                                                key={typeof table === "string" ? table : table.id}
                                                                value={typeof table === "string" ? table : table.name}
                                                            >
                                                                {typeof table === "string" ? table : table.name}
                                                            </SelectItem>
                                                        ))
                                                    ) : (
                                                        <div className="px-2 py-1 text-sm text-gray-500">
                                                            {searchTerm ? "No matching tables" : "No tables available"}
                                                        </div>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>FK Identifier</Label>
                                            <Select
                                                value={editingFilter?.fkIdentifierName || ""}
                                                onValueChange={(value) => handleFilterChange("fkIdentifierName", value)}
                                                disabled={
                                                    isLoadingColumns || errorColumns || columns.length === 0 || !editingFilter?.fkTableName
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue
                                                        placeholder={
                                                            isLoadingColumns
                                                                ? "Loading..."
                                                                : errorColumns
                                                                    ? "Error loading columns"
                                                                    : columns.length === 0 || !editingFilter?.fkTableName
                                                                        ? "Select a table first"
                                                                        : "Select a column"
                                                        }
                                                    />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <div className="px-2 py-1">
                                                        <Input
                                                            placeholder="Search columns..."
                                                            value={searchColumnTerm}
                                                            onChange={(e) => setSearchColumnTerm(e.target.value)}
                                                            className="w-full"
                                                            onMouseDown={(e) => e.stopPropagation()}
                                                            onKeyDown={(e) => e.stopPropagation()}
                                                        />
                                                    </div>
                                                    {filteredColumns.length > 0 ? (
                                                        filteredColumns?.map((column) => (
                                                            <SelectItem key={column.columnname} value={column.columnname}>
                                                                {column.columnname}
                                                            </SelectItem>
                                                        ))
                                                    ) : (
                                                        <div className="px-2 py-1 text-sm text-gray-500">
                                                            {searchColumnTerm
                                                                ? "No matching columns"
                                                                : editingFilter?.fkTableName
                                                                    ? "No columns available"
                                                                    : "Select a table first"}
                                                        </div>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>FK Primary Key</Label>
                                            <Select
                                                value={editingFilter?.fkPrimarykeyName || ""}
                                                onValueChange={(value) => handleFilterChange("fkPrimarykeyName", value)}
                                                disabled={
                                                    isLoadingColumns || errorColumns || columns.length === 0 || !editingFilter?.fkTableName
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue
                                                        placeholder={
                                                            isLoadingColumns
                                                                ? "Loading..."
                                                                : errorColumns
                                                                    ? "Error loading columns"
                                                                    : columns.length === 0 || !editingFilter?.fkTableName
                                                                        ? "Select a table first"
                                                                        : "Select a column"
                                                        }
                                                    />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <div className="px-2 py-1">
                                                        <Input
                                                            placeholder="Search columns..."
                                                            value={searchColumnTerm}
                                                            onChange={(e) => setSearchColumnTerm(e.target.value)}
                                                            className="w-full"
                                                            onMouseDown={(e) => e.stopPropagation()}
                                                            onKeyDown={(e) => e.stopPropagation()}
                                                        />
                                                    </div>
                                                    {filteredColumns.length > 0 ? (
                                                        filteredColumns?.map((column) => (
                                                            <SelectItem key={column.columnname} value={column.columnname}>
                                                                {column.columnname}
                                                            </SelectItem>
                                                        ))
                                                    ) : (
                                                        <div className="px-2 py-1 text-sm text-gray-500">
                                                            {searchColumnTerm
                                                                ? "No matching columns"
                                                                : editingFilter?.fkTableName
                                                                    ? "No columns available"
                                                                    : "Select a table first"}
                                                        </div>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <Label>Where Clause</Label>
                                    <Textarea
                                        value={editingFilter.whereclause || ""}
                                        onChange={(e) => handleFilterChange("whereclause", e.target.value)}
                                        placeholder="SQL where clause"
                                        rows={3}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Selector Query</Label>
                                    <Textarea
                                        value={editingFilter.selector_query || ""}
                                        onChange={(e) => handleFilterChange("selector_query", e.target.value)}
                                        placeholder="SQL query for selector options"
                                        rows={3}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Default Value Expression</Label>
                                    <Input
                                        value={editingFilter.defaultValueExpression || ""}
                                        onChange={(e) => handleFilterChange("defaultValueExpression", e.target.value)}
                                        placeholder="Default value expression"
                                    />
                                </div> */}

                                <div className="flex justify-end gap-2">
                                    <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                                        Cancel
                                    </Button>
                                    <Button onClick={handleSaveFilter}>Save Filter</Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    )
}
