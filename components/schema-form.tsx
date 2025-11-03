"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarIcon, Loader2 } from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

interface SchemaField {
  name: string
  type: string
  required: boolean
  maxLength?: number
  references?: {
    table: string
    column: string
    displayColumn: string
  }
  options?: string[]
}

interface SchemaFormProps {
  schema: SchemaField[]
  data?: Record<string, any>
  onSubmit: (data: Record<string, any>) => Promise<void>
  onCancel: () => void
  title: string
  isLoading?: boolean
  fields: any
}

export function SchemaForm({ schema, data, onSubmit, onCancel, title, isLoading }: SchemaFormProps) {
  console.log(schema)
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [referenceData, setReferenceData] = useState<Record<string, any[]>>({})
  const [loadingReferences, setLoadingReferences] = useState(true)

useEffect(() => {
  // Initialize form data
  const initialData: Record<string, any> = {}
  
  // Get the fields array from schema (handle both formats)
  const fields = Array.isArray(schema) ? schema : schema?.fields || []
  
  fields.forEach((field:any) => {
    if (field.type == "date") {
      initialData[field.name] = data?.[field.name] || undefined
    } else if (field.type == "number") {
      initialData[field.name] = data?.[field.name] || null
    } else {
      initialData[field.name] = data?.[field.name] || ""
    }
  })
  
  setFormData(initialData)

  // Load reference data for dropdowns
  loadReferenceData()
}, [schema, data])
  console.log('form==>',formData)

  const loadReferenceData = async () => {
    const fields:any[] = Array.isArray(schema) ? schema : schema?.fields || []

    const references = fields.filter((field) => field.references)
    const referencePromises = references.map(async (field) => {
      if (!field.references) return null

      try {
        const refTable = field.references.table.replace(/s$/, '')
        const response = await fetch(`/api/data/${refTable}`)
        const result = await response.json()
        if (result.success) {
          return { [field.references.table]: result.data }
        }
      } catch (error) {
        console.error(`Error loading reference data for ${field.references.table}:`, error)
      }
      return null
    })

    const results = await Promise.all(referencePromises)
    const refData: Record<string, any[]> = {}
    results.forEach((result) => {
      if (result) {
        Object.assign(refData, result)
      }
    })

    setReferenceData(refData)
    setLoadingReferences(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData)
  }

  const handleFieldChange = (fieldName: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: value,
    }))
  }

  const renderField = (field: SchemaField) => {
  
    const value = formData[field.name]
console.log(value)
    // Reference field (dropdown)
    if (field.references) {
      const options = referenceData[field.references.table] || []
      return (
        <div key={field.name} className="space-y-2">
          <Label htmlFor={field.name}>
            {field.name.charAt(0).toUpperCase() + field.name.slice(1).replace(/([A-Z])/g, " $1")}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <Select
            value={value}
            onValueChange={(newValue) => handleFieldChange(field.name, newValue)}
            disabled={loadingReferences}
          >
            <SelectTrigger>
              <SelectValue placeholder={loadingReferences ? "Loading..." : `Select ${field.name}`} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option[field.references!.column]} value={option[field.references!.column]}>
                  {option[field.references!.displayColumn]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )
    }

    // Options field (select)
    if (field.options) {
      return (
        <div key={field.name} className="space-y-2">
          <Label htmlFor={field.name}>
            {field.name.charAt(0).toUpperCase() + field.name.slice(1).replace(/([A-Z])/g, " $1")}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <Select value={value} onValueChange={(newValue) => handleFieldChange(field.name, newValue)}>
            <SelectTrigger>
              <SelectValue placeholder={`Select ${field.name}`} />
            </SelectTrigger>
            <SelectContent>
              {field.options.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )
    }

   if (field.type === "date") {
      return (
        <div key={field.name} className="space-y-2">
          <Label htmlFor={field.name}>
            {field.name.charAt(0).toUpperCase() + field.name.slice(1).replace(/([A-Z])/g, " $1")}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn("w-full justify-start text-left font-normal", !value && "text-muted-foreground")}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {value ? format(new Date(value), "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={value ? new Date(value) : undefined}
                onSelect={(date) => handleFieldChange(field.name, date?.toISOString().split("T")[0])}
                autoFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      )
    }

    // Textarea for long text
    if (field.type === "text" && field.maxLength && field.maxLength > 255) {
      return (
        <div key={field.name} className="space-y-2">
          <Label htmlFor={field.name}>
            {field.name.charAt(0).toUpperCase() + field.name.slice(1).replace(/([A-Z])/g, " $1")}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <Textarea
            id={field.name}
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            placeholder={`Enter ${field.name}`}
            maxLength={field.maxLength}
            rows={4}
          />
          {field.maxLength && (
            <div className="text-xs text-muted-foreground text-right">
              {value?.length || 0}/{field.maxLength}
            </div>
          )}
        </div>
      )
    }

    // Default input field
    return (
      <div key={field.name} className="space-y-2">
        <Label htmlFor={field.name}>
          {field.name.charAt(0).toUpperCase() + field.name.slice(1).replace(/([A-Z])/g, " $1")}
          {field.required && <span className="text-red-500 ml-1">*</span>}
        </Label>
        <Input
          id={field.name}
          type={field.type === "number" ? "number" : "text"}
          value={value}
          onChange={(e) => handleFieldChange(field.name, e.target.value)}
          placeholder={`Enter ${field.name}`}
          maxLength={field.maxLength}
          required={field.required}
        />
      </div>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {title}
          {loadingReferences && <Loader2 className="h-4 w-4 animate-spin" />}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
         <div className="grid gap-4 h-[55vh] overflow-y-scroll">
  {(Array.isArray(schema) ? schema : schema?.fields)?.map(renderField)}
</div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || loadingReferences}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {data ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
