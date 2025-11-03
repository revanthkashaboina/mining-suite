"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Database,
  Plus,
  Edit,
  Trash2,
  Save,
  RefreshCw,
  Download,
  Settings,
  AlertTriangle,
  CheckCircle,
  Info,
} from "lucide-react"

interface EnumValue {
  name: string
  description?: string
}

interface EnumDefinition {
  name: string
  values: EnumValue[]
  description?: string
  usedInTables: string[]
}

interface TableColumn {
  name: string
  type: string
  nullable: boolean
  defaultValue?: string
  description?: string
}

interface TableDefinition {
  name: string
  schema: string
  columns: TableColumn[]
  primaryKey: string[]
  foreignKeys: Array<{
    column: string
    referencedTable: string
    referencedColumn: string
  }>
  indexes: string[]
  description?: string
}

export function SchemaManagementInterface() {
  const [enums, setEnums] = useState<EnumDefinition[]>([])
  const [tables, setTables] = useState<TableDefinition[]>([])
  const [selectedEnum, setSelectedEnum] = useState<EnumDefinition | null>(null)
  const [selectedTable, setSelectedTable] = useState<TableDefinition | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null)

  // Initialize with current Prisma enums
  useEffect(() => {
    const initialEnums: EnumDefinition[] = [
      {
        name: "UserRole",
        values: [
          { name: "ADMIN", description: "System administrator" },
          { name: "MANAGER", description: "Department manager" },
          { name: "SUPERVISOR", description: "Site supervisor" },
          { name: "OPERATOR", description: "Equipment operator" },
          { name: "VIEWER", description: "Read-only access" },
        ],
        description: "User access levels and permissions",
        usedInTables: ["users"],
      },
      {
        name: "EmployeeStatus",
        values: [
          { name: "ACTIVE", description: "Currently employed" },
          { name: "INACTIVE", description: "Temporarily inactive" },
          { name: "TERMINATED", description: "Employment terminated" },
          { name: "ON_LEAVE", description: "On extended leave" },
        ],
        description: "Employee employment status",
        usedInTables: ["employees"],
      },
      {
        name: "VehicleStatus",
        values: [
          { name: "ACTIVE", description: "Operational and available" },
          { name: "MAINTENANCE", description: "Under maintenance" },
          { name: "RETIRED", description: "Retired from service" },
          { name: "OUT_OF_SERVICE", description: "Temporarily out of service" },
        ],
        description: "Vehicle operational status",
        usedInTables: ["vehicles"],
      },
      {
        name: "VehicleType",
        values: [
          { name: "TRUCK", description: "Dump truck" },
          { name: "EXCAVATOR", description: "Excavator" },
          { name: "BULLDOZER", description: "Bulldozer" },
          { name: "LOADER", description: "Wheel loader" },
          { name: "DRILL", description: "Drilling equipment" },
          { name: "CRUSHER", description: "Crushing equipment" },
          { name: "CONVEYOR", description: "Conveyor system" },
          { name: "GENERATOR", description: "Power generator" },
          { name: "PUMP", description: "Water/fuel pump" },
          { name: "OTHER", description: "Other equipment type" },
        ],
        description: "Types of mining vehicles and equipment",
        usedInTables: ["vehicles"],
      },
      {
        name: "ProductionStatus",
        values: [
          { name: "PLANNED", description: "Production planned" },
          { name: "IN_PROGRESS", description: "Currently in progress" },
          { name: "COMPLETED", description: "Successfully completed" },
          { name: "CANCELLED", description: "Cancelled" },
          { name: "ON_HOLD", description: "Temporarily on hold" },
        ],
        description: "Production record status",
        usedInTables: ["production_records"],
      },
      {
        name: "MaintenanceType",
        values: [
          { name: "PREVENTIVE", description: "Scheduled preventive maintenance" },
          { name: "CORRECTIVE", description: "Corrective maintenance" },
          { name: "EMERGENCY", description: "Emergency repair" },
          { name: "OVERHAUL", description: "Major overhaul" },
        ],
        description: "Types of maintenance activities",
        usedInTables: ["maintenance_records"],
      },
    ]
    setEnums(initialEnums)
  }, [])

  const handleAddEnumValue = (enumName: string, newValue: EnumValue) => {
    setEnums((prev) => prev.map((e) => (e.name === enumName ? { ...e, values: [...e.values, newValue] } : e)))
    setMessage({ type: "success", text: `Added value "${newValue.name}" to enum ${enumName}` })
  }

  const handleRemoveEnumValue = (enumName: string, valueName: string) => {
    setEnums((prev) =>
      prev.map((e) => (e.name === enumName ? { ...e, values: e.values.filter((v) => v.name !== valueName) } : e)),
    )
    setMessage({ type: "success", text: `Removed value "${valueName}" from enum ${enumName}` })
  }

  const handleCreateEnum = (newEnum: EnumDefinition) => {
    setEnums((prev) => [...prev, newEnum])
    setMessage({ type: "success", text: `Created new enum "${newEnum.name}"` })
  }

  const generatePrismaMigration = async () => {
    setIsLoading(true)
    try {
      // This would generate a Prisma migration file
      // For now, we'll show the migration content
      const migrationContent = generateMigrationSQL()

      // Create a downloadable file
      const blob = new Blob([migrationContent], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `migration_${Date.now()}.sql`
      a.click()
      URL.revokeObjectURL(url)

      setMessage({ type: "success", text: "Migration file generated and downloaded" })
    } catch (error) {
      setMessage({ type: "error", text: "Failed to generate migration" })
    } finally {
      setIsLoading(false)
    }
  }

  const generateMigrationSQL = () => {
    let sql = `-- Generated migration for enum changes\n-- Generated at: ${new Date().toISOString()}\n\n`

    enums.forEach((enumDef) => {
      sql += `-- Update enum ${enumDef.name}\n`
      sql += `DROP TYPE IF EXISTS "${enumDef.name}" CASCADE;\n`
      sql += `CREATE TYPE "${enumDef.name}" AS ENUM (\n`
      sql += enumDef.values.map((v) => `  '${v.name}'`).join(",\n")
      sql += "\n);\n\n"
    })

    return sql
  }

  const exportSchema = () => {
    const schemaData = {
      enums,
      tables,
      exportedAt: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(schemaData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `schema_export_${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)

    setMessage({ type: "success", text: "Schema exported successfully" })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Schema Management</h2>
          <p className="text-sm text-muted-foreground">
            Manage database schema, ENUM values, and generate Prisma migrations
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportSchema}>
            <Download className="h-4 w-4 mr-2" />
            Export Schema
          </Button>
          <Button size="sm" onClick={generatePrismaMigration} disabled={isLoading}>
            {isLoading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Generate Migration
          </Button>
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <Alert
          className={
            message.type === "error"
              ? "border-red-200 bg-red-50"
              : message.type === "success"
                ? "border-green-200 bg-green-50"
                : "border-blue-200 bg-blue-50"
          }
        >
          {message.type === "error" ? (
            <AlertTriangle className="h-4 w-4" />
          ) : message.type === "success" ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <Info className="h-4 w-4" />
          )}
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="enums" className="space-y-4">
        <TabsList>
          <TabsTrigger value="enums">ENUM Management</TabsTrigger>
          <TabsTrigger value="tables">Table Structure</TabsTrigger>
          <TabsTrigger value="migration">Migration Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="enums" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Enum List */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">ENUM Types</CardTitle>
                    <CreateEnumDialog onCreateEnum={handleCreateEnum} />
                  </div>
                  <CardDescription>Click to manage enum values</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-2">
                      {enums.map((enumDef) => (
                        <div
                          key={enumDef.name}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                            selectedEnum?.name === enumDef.name ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                          }`}
                          onClick={() => setSelectedEnum(enumDef)}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">{enumDef.name}</span>
                            <Badge variant="secondary" className="text-xs">
                              {enumDef.values.length}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{enumDef.description}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {enumDef.usedInTables.map((table) => (
                              <Badge key={table} variant="outline" className="text-xs">
                                {table}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>

            {/* Enum Details */}
            <div className="lg:col-span-2">
              {selectedEnum ? (
                <EnumEditor
                  enumDef={selectedEnum}
                  onAddValue={(value) => handleAddEnumValue(selectedEnum.name, value)}
                  onRemoveValue={(valueName) => handleRemoveEnumValue(selectedEnum.name, valueName)}
                />
              ) : (
                <Card>
                  <CardContent className="flex items-center justify-center h-[400px]">
                    <div className="text-center">
                      <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Select an ENUM type to manage its values</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="tables" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Table Structure Overview</CardTitle>
              <CardDescription>Current database table definitions and relationships</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Table structure management coming soon</p>
                <p className="text-sm text-muted-foreground mt-2">
                  This feature will allow you to view and modify table structures
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="migration" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Migration Preview</CardTitle>
              <CardDescription>Preview the SQL migration that will be generated</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted rounded-lg p-4">
                <pre className="text-sm overflow-x-auto">
                  <code>{generateMigrationSQL()}</code>
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Enum Editor Component
function EnumEditor({
  enumDef,
  onAddValue,
  onRemoveValue,
}: {
  enumDef: EnumDefinition
  onAddValue: (value: EnumValue) => void
  onRemoveValue: (valueName: string) => void
}) {
  const [newValueName, setNewValueName] = useState("")
  const [newValueDescription, setNewValueDescription] = useState("")

  const handleAddValue = () => {
    if (newValueName.trim()) {
      onAddValue({
        name: newValueName.trim().toUpperCase(),
        description: newValueDescription.trim() || undefined,
      })
      setNewValueName("")
      setNewValueDescription("")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Edit className="h-4 w-4" />
          {enumDef.name}
        </CardTitle>
        <CardDescription>{enumDef.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add New Value */}
        <div className="border rounded-lg p-4 bg-muted/20">
          <h4 className="font-medium text-sm mb-3">Add New Value</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="valueName" className="text-xs">
                Value Name
              </Label>
              <Input
                id="valueName"
                placeholder="NEW_VALUE"
                value={newValueName}
                onChange={(e) => setNewValueName(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="valueDescription" className="text-xs">
                Description (Optional)
              </Label>
              <Input
                id="valueDescription"
                placeholder="Description of the value"
                value={newValueDescription}
                onChange={(e) => setNewValueDescription(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <Button size="sm" onClick={handleAddValue} disabled={!newValueName.trim()} className="mt-3">
            <Plus className="h-3 w-3 mr-1" />
            Add Value
          </Button>
        </div>

        <Separator />

        {/* Current Values */}
        <div>
          <h4 className="font-medium text-sm mb-3">Current Values</h4>
          <div className="space-y-2">
            {enumDef.values.map((value) => (
              <div key={value.name} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <span className="font-medium text-sm">{value.name}</span>
                  {value.description && <p className="text-xs text-muted-foreground">{value.description}</p>}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemoveValue(value.name)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Usage Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <h4 className="font-medium text-sm text-blue-900 mb-2">Usage Information</h4>
          <p className="text-xs text-blue-700 mb-2">This enum is used in the following tables:</p>
          <div className="flex flex-wrap gap-1">
            {enumDef.usedInTables.map((table) => (
              <Badge key={table} variant="outline" className="text-xs border-blue-300 text-blue-700">
                {table}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Create Enum Dialog Component
function CreateEnumDialog({ onCreateEnum }: { onCreateEnum: (enumDef: EnumDefinition) => void }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [values, setValues] = useState<EnumValue[]>([])
  const [newValue, setNewValue] = useState("")

  const handleAddValue = () => {
    if (newValue.trim()) {
      setValues((prev) => [...prev, { name: newValue.trim().toUpperCase() }])
      setNewValue("")
    }
  }

  const handleCreate = () => {
    if (name.trim() && values.length > 0) {
      onCreateEnum({
        name: name.trim(),
        description: description.trim() || undefined,
        values,
        usedInTables: [],
      })
      setOpen(false)
      setName("")
      setDescription("")
      setValues([])
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Plus className="h-3 w-3 mr-1" />
          New ENUM
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New ENUM</DialogTitle>
          <DialogDescription>Define a new enumeration type with its possible values</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="enumName">ENUM Name</Label>
            <Input id="enumName" placeholder="MyEnumType" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="enumDescription">Description (Optional)</Label>
            <Textarea
              id="enumDescription"
              placeholder="Description of this enum type"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>
          <div>
            <Label>Values</Label>
            <div className="flex gap-2 mt-1">
              <Input
                placeholder="VALUE_NAME"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddValue()}
              />
              <Button size="sm" onClick={handleAddValue}>
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {values.map((value, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {value.name}
                  <button
                    onClick={() => setValues((prev) => prev.filter((_, i) => i !== index))}
                    className="ml-1 text-red-600 hover:text-red-700"
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!name.trim() || values.length === 0}>
            Create ENUM
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
