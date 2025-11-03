"use client"

import * as React from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SchemaField } from "@/components/schema-field"
import { Plus, Trash2, Save, X, ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "@/components/ui/separator"
import { useEffect } from "react"

const getEmptyLine = (fields, parentKeyField) => {
    const line = {}
    fields
        .filter(field => !field.readOnly && field.isDisplayed && field.name !== parentKeyField)
        .forEach((field) => {
            line[field.name] = ""
        })
    return line
}

export default function NewWithItemsPage() {
    const router = useRouter()
    const params = useParams()
    const { toast } = useToast()
    const windowId = params.windowId;
    const searchParams = useSearchParams()
    const recordId = params.recordId;

    const [windowDef, setWindowDef] = React.useState(null)
    const [headerData, setHeaderData] = React.useState({})
    const [linesData, setLinesData] = React.useState([])
    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [errors, setErrors] = React.useState({})
    const [loading, setLoading] = React.useState(false)

    // Initialize linesData based on linesTab fields after windowDef is fetched
    useEffect(() => {
        if (windowDef) {
            const linesTab = windowDef.tabs.find((t) => !t.isHeaderTab)
            if (linesTab) {
                setLinesData([getEmptyLine(linesTab.fields, linesTab.parentKeyField)])
            }
        }
    }, [windowDef])

    // Fetch window definition
    useEffect(() => {
        const fetchWindowDefinition = async () => {
            try {
                const response = await fetch(`/api/windows/${windowId}/definition`)
                const def = await response.json()
                setWindowDef(def)
            } catch (error) {
                console.error("[v0] Error fetching window definition:", error)
                toast({
                    title: "Error",
                    description: "Failed to load window definition",
                    variant: "destructive",
                })
            }
        }

        fetchWindowDefinition()
    }, [windowId, toast])

    // Fetch line items
    useEffect(() => {
        const mainTab = windowDef?.tabs[1]
        if (!recordId || !mainTab) return

        const fetchDataLines = async () => {
            try {
                const res = await fetch(`/api/windows/${linesTab.tableName}/records`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        parentKeyField: linesTab.parentKeyField,
                        parentKeyValue: recordId,
                    }),
                })
                const result = await res.json()
                const formattedLines = result.data?.map(line => {
                    const newLine = getEmptyLine(linesTab.fields, linesTab.parentKeyField)
                    linesTab.fields
                        .filter(f => !f.readOnly && f.isDisplayed && f.name !== linesTab.parentKeyField)
                        .forEach(f => newLine[f.name] = line[f.name] ?? "")
                    newLine.id = line.id // Preserve existing line ID
                    return newLine
                }) || [getEmptyLine(linesTab.fields, linesTab.parentKeyField)]
                setLinesData(formattedLines)
            } catch (err) {
                console.error("Error fetching line items:", err)
                toast({ title: "Error", description: "Failed to load line items", variant: "destructive" })
            }
        }

        fetchDataLines()
    }, [windowDef, recordId, toast])

    // Fetch existing record data if recordId is present
    useEffect(() => {
        if (!recordId || !windowDef) return

        const fetchHeader = async () => {
            try {
                setLoading(true)
                const res = await fetch(`/api/windows/${windowId}/records/${recordId}`)
                if (!res.ok) throw new Error(`Failed to fetch record`)
                const record = await res.json()
                if (record.success) setHeaderData(record.data)
                toast({ title: "Record Loaded", description: "Existing record data loaded." })
            } catch (err) {
                console.error("Error fetching header data:", err)
                toast({ title: "Error", description: err.message || "Failed to load record", variant: "destructive" })
            } finally {
                setLoading(false)
            }
        }
        fetchHeader()
    }, [recordId, windowDef, windowId, toast])

    // Calculate total amount when lines change
    useEffect(() => {
        const total = linesData.reduce((sum, line) => {
            const quantity = Number.parseFloat(line.quantity) || 0
            const unitPrice = Number.parseFloat(line.unit_price) || 0
            return sum + quantity * unitPrice
        }, 0)

        setHeaderData((prev) => ({ ...prev, total_amount: total }))
    }, [linesData])

    const handleHeaderFieldChange = (fieldName, value) => {
        setHeaderData((prev) => ({ ...prev, [fieldName]: value }))
        setErrors((prev) => {
            const newErrors = { ...prev }
            delete newErrors[`header_${fieldName}`]
            return newErrors
        })
    }

    const handleLineFieldChange = (lineIndex, fieldName, value) => {
        setLinesData((prev) => {
            const newLines = [...prev]
            newLines[lineIndex] = { ...newLines[lineIndex], [fieldName]: value }

            // Auto-calculate line total if quantity or unit_price changes
            if (fieldName === "quantity" || fieldName === "unit_price") {
                const quantity = Number.parseFloat(newLines[lineIndex].quantity) || 0
                const unitPrice = Number.parseFloat(newLines[lineIndex].unit_price) || 0
                newLines[lineIndex].line_total = quantity * unitPrice
            }

            return newLines
        })
        setErrors((prev) => {
            const newErrors = { ...prev }
            delete newErrors[`line_${lineIndex}_${fieldName}`]
            return newErrors
        })
    }

    const addLine = () => {
        const linesTab = windowDef?.tabs.find((t) => !t.isHeaderTab)
        if (!linesTab) return
        setLinesData((prev) => [...prev, getEmptyLine(linesTab.fields, linesTab.parentKeyField)])
    }

    const removeLine = (index) => {
        if (linesData.length > 1) {
            setLinesData((prev) => prev.filter((_, i) => i !== index))
        }
    }

    const validateForm = () => {
        const newErrors = {}

        if (!windowDef) return false

        const headerTab = windowDef.tabs.find((t) => t.isHeaderTab)
        const linesTab = windowDef.tabs.find((t) => !t.isHeaderTab)

        if (!headerTab || !linesTab) return false

        // Validate header required fields
        headerTab.fields.forEach((field) => {
            if (field.required && !field.readOnly && !headerData[field.name]) {
                newErrors[`header_${field.name}`] = `${field.label} is required`
            }
        })

        // Validate lines required fields
        linesData.forEach((line, index) => {
            linesTab.fields
                .filter(field => !field.readOnly && field.isDisplayed && field.name !== linesTab.parentKeyField)
                .forEach((field) => {
                    if (
                        field.required &&
                        (line[field.name] === undefined || line[field.name] === null || line[field.name] === "")
                    ) {
                        newErrors[`line_${index}_${field.name}`] = `${field.label} is required`
                    }
                    // Additional validation for numeric fields
                    if (field.name === "quantity" && (line.quantity <= 0 || line.quantity === "")) {
                        newErrors[`line_${index}_quantity`] = "Quantity must be greater than 0"
                    }
                    if (field.name === "unit_price" && (line.unit_price <= 0 || line.unit_price === "")) {
                        newErrors[`line_${index}_unit_price`] = "Unit price must be greater than 0"
                    }
                })
        })

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!validateForm()) {
            toast({
                title: "Validation Error",
                description: "Please fill in all required fields",
                variant: "destructive",
            })
            return
        }

        setIsSubmitting(true)
        const headerTab = windowDef.tabs.find((t) => t.isHeaderTab)
        const linesTab = windowDef.tabs.find((t) => !t.isHeaderTab)
        const allowedHeaderFields = headerTab.fields.map((f) => f.name)
        const allowedLineFields = linesTab.fields
            .filter(field => !field.readOnly && field.isDisplayed && field.name !== linesTab.parentKeyField)
            .map((f) => f.name)
        // Filter formData to include only allowed fields
        const filteredHeaderData = {}
        Object.keys(headerData).forEach((key) => {
            if (allowedHeaderFields.includes(key)) {
                filteredHeaderData[key] = headerData[key]
            }
        })
        const filteredLinesData = linesData.map(line => {
            const filteredLine = {}
            Object.keys(line).forEach((key) => {
                if (allowedLineFields.includes(key)) {
                    filteredLine[key] = line[key]
                }
            })
            return filteredLine
        })

        try {
            const response = await fetch(`/api/windows/${windowId}/records`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "multi",
                    windowId,
                    headerData: filteredHeaderData,
                    parentKey: linesTab.parentKeyField,
                    recordId,
                    linesData: filteredLinesData,
                    lineTable: linesTab.tableName,
                }),
            })

            if (response.ok) {
                const result = await response.json()
                toast({
                    title: "Success",
                    description: `Record created with ${linesData.length} line(s)`,
                })
                router.back();
            } else {
                const error = await response.json()
                throw new Error(error.error || "Submit failed")
            }
        } catch (error) {
            console.error("[v0] Error submitting form:", error)
            toast({
                title: "Error",
                description: error.message || "Failed to create record",
                variant: "destructive",
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleCancel = () => {
        router.push(`/window/${windowId}`)
    }

    if (!windowDef || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
                </div>
            </div>

        )
    }

    const headerTab = windowDef.tabs.find((t) => t.isHeaderTab)
    const linesTab = windowDef.tabs.find((t) => !t.isHeaderTab)

    if (!headerTab || !linesTab) {
        return <div>Invalid window configuration</div>
    }

    const totalAmount = linesData.reduce((sum, line) => {
        const quantity = Number.parseFloat(line.quantity) || 0
        const unitPrice = Number.parseFloat(line.unit_price) || 0
        return sum + quantity * unitPrice
    }, 0)

    return (
        <div className="flex flex-col h-screen bg-background">
            {/* Fixed Header */}
            <div className="flex-none border-b bg-white">
                <div className="container mx-auto p-3">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={handleCancel}>
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold">
                                {headerTab.tabName} with {linesTab.tabName}
                            </h1>
                            <p className="text-sm text-muted-foreground">Create header and line items together</p>
                        </div>
                        {/* {totalAmount > 0 && (
                            <Badge variant="outline" className="ml-auto text-base">
                                Total: {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(totalAmount)}
                            </Badge>
                        )} */}
                    </div>
                </div>
            </div>

            {/* Scrollable Form Content */}
            <div className="flex-1 overflow-y-auto">
                <div className="container mx-auto p-3">
                    <form onSubmit={handleSubmit} className="space-y-6 pb-6">
                        {/* Header Section */}
                        <Card className="bg-white py-3">
                            <CardHeader>
                                <CardTitle className="text-xl">{headerTab.tabName} Information</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {headerTab.fields
                                        .filter((field) => !field.readOnly && field.name !== "total_amount")
                                        .map((field) => (
                                            <div key={field.name} className={field.type === "textarea" ? "md:col-span-2 lg:col-span-3" : ""}>
                                                <SchemaField
                                                    field={field}
                                                    value={headerData[field.name]}
                                                    onChange={(value) => handleHeaderFieldChange(field.name, value)}
                                                    error={errors[`header_${field.name}`]}
                                                    selectedRecord={headerData}
                                                    windowId={windowId}
                                                />
                                            </div>
                                        ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Separator />

                        {/* Lines Section */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-xl font-semibold">{linesTab.tabName}</h2>
                                    <Badge variant="secondary">{linesData.length} items</Badge>
                                </div>
                                <Button type="button" onClick={addLine} variant="outline">
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Line
                                </Button>
                            </div>

                            <div className="space-y-4">
                                {linesData.map((line, index) => (
                                    <Card key={index} className="relative">
                                        <CardHeader className="">
                                            <div className="flex items-center justify-between">
                                                <CardTitle className="text-base font-medium">Line {index + 1}</CardTitle>
                                                <div className="flex items-center gap-2">
                                                    {line.quantity && line.unit_price && (
                                                        <Badge variant="outline">
                                                            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
                                                                (Number.parseFloat(line.quantity) || 0) * (Number.parseFloat(line.unit_price) || 0),
                                                            )}
                                                        </Badge>
                                                    )}
                                                    {/* {linesData.length > 1 && (
                                                        <Button type="button" variant="ghost" size="sm" onClick={() => removeLine(index)}>
                                                            <Trash2 className="h-4 w-4 text-destructive" />
                                                        </Button>
                                                    )} */}
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                {linesTab.fields
                                                    .filter(
                                                        (field) =>
                                                            !field.readOnly &&
                                                            field.isDisplayed &&
                                                            field.name !== linesTab.parentKeyField
                                                    )
                                                    .map((field) => (
                                                        <div
                                                            key={field.name}
                                                            className={field.type === "textarea" ? "md:col-span-2 lg:col-span-4" : ""}
                                                        >
                                                            <SchemaField
                                                                field={field}
                                                                value={line[field.name]}
                                                                onChange={(value) => handleLineFieldChange(index, field.name, value)}
                                                                error={errors[`line_${index}_${field.name}`]}
                                                                selectedRecord={line}
                                                                windowId={windowId}
                                                            />
                                                        </div>
                                                    ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            {/* Sticky Footer with Action Buttons */}
            <div className="flex-none border-t bg-card shadow-lg">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {totalAmount > 0 && (
                                <div className="text-sm">
                                    <span className="text-muted-foreground">Grand Total ({linesData.length} items): </span>
                                    <span className="text-xl font-bold">
                                        {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(totalAmount)}
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" onClick={handleCancel} disabled={isSubmitting}>
                                <X className="h-4 w-4 mr-2" />
                                Cancel
                            </Button>
                            <Button onClick={handleSubmit} disabled={isSubmitting}>
                                <Save className="h-4 w-4 mr-2" />
                                {isSubmitting ? "Saving..." : "Save"}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}