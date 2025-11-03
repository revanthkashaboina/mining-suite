// "use client"

// import * as React from "react"
// import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
// import { Button } from "@/components/ui/button"
// import { SchemaField } from "@/components/schema-field"
// import type { FieldDefinition, FieldDependency } from "@/lib/types/schema"
// import { Loader2 } from "lucide-react"
// import { useToast } from "@/hooks/use-toast"


// interface SchemaFormDialogProps {
//   open: boolean
//   onOpenChange: (open: boolean) => void
//   title: string
//   fields: FieldDefinition[]
//   initialData?: any
//   onSubmit: (data: any) => Promise<void>
//   mode: "create" | "update"
//   windowId: string
// }

// export function SchemaFormDialog({
//   open,
//   onOpenChange,
//   title,
//   fields,
//   initialData,
//   onSubmit,
//   mode,
//   windowId,
// }: SchemaFormDialogProps) {
//   const [formData, setFormData] = React.useState<any>({})
//   const [errors, setErrors] = React.useState<Record<string, string>>({})
//   const [loading, setLoading] = React.useState(false)
//   const [fieldStates, setFieldStates] = React.useState<
//     Record<string, { visible: boolean; required: boolean; disabled: boolean }>
//   >({})
//   const { toast } = useToast();
//   console.log(initialData, fields)
//   React.useEffect(() => {
//     if (open) {
//       if (mode === "update" && initialData) {
//         setFormData(initialData)
//       } else {
//         const defaults: any = {}
//         fields.forEach((field) => {
//           if (field.defaultValue !== undefined) {
//             defaults[field.name] = field.defaultValue
//           } else if (field.type === "checkbox-group") {
//             defaults[field.name] = [] // Initialize as empty array for checkbox-group
//           }
//         })
//         setFormData(defaults)
//       }
//       setErrors({})
//       initializeFieldStates()
//     }
//   }, [open, mode, initialData, fields])

//   React.useEffect(() => {
//     updateFieldStates()
//   }, [formData])

//   const initializeFieldStates = () => {
//     const states: Record<string, { visible: boolean; required: boolean; disabled: boolean }> = {}
//     fields.forEach((field) => {
//       states[field.name] = {
//         visible: true,
//         required: field.required || false,
//         disabled: field.readonly || false,
//       }
//     })
//     setFieldStates(states)
//   }

//   const updateFieldStates = () => {
//     const newStates = { ...fieldStates }

//     fields.forEach((field) => {
//       if (field.dependencies && field.dependencies.length > 0) {
//         field.dependencies.forEach((dep) => {
//           const sourceValue = formData[dep.sourceField]
//           const conditionMet = evaluateCondition(sourceValue, dep.condition)

//           if (!newStates[field.name]) {
//             newStates[field.name] = {
//               visible: true,
//               required: field.required || false,
//               disabled: field.readonly || false,
//             }
//           }

//           switch (dep.action) {
//             case "show":
//               newStates[field.name].visible = conditionMet
//               break
//             case "hide":
//               newStates[field.name].visible = !conditionMet
//               break
//             case "require":
//               newStates[field.name].required = conditionMet
//               break
//             case "optional":
//               newStates[field.name].required = !conditionMet
//               break
//             case "enable":
//               newStates[field.name].disabled = !conditionMet
//               break
//             case "disable":
//               newStates[field.name].disabled = conditionMet
//               break
//           }
//         })
//       }
//     })

//     setFieldStates(newStates)
//   }

//   const evaluateCondition = (value: any, condition: FieldDependency["condition"]): boolean => {
//     switch (condition.operator) {
//       case "equals":
//         return value === condition.value
//       case "notEquals":
//         return value !== condition.value
//       case "in":
//         return Array.isArray(condition.value) && condition.value.includes(value)
//       case "notIn":
//         return Array.isArray(condition.value) && !condition.value.includes(value)
//       case "greaterThan":
//         return Number(value) > Number(condition.value)
//       case "lessThan":
//         return Number(value) < Number(condition.value)
//       default:
//         return true
//     }
//   }

//   const validateForm = () => {
//     const newErrors: Record<string, string> = {}

//     fields.forEach((field) => {
//       const fieldState = fieldStates[field.name]
//       if (!fieldState || !fieldState.visible) return

//       const isRequired = fieldState.required
//       if (isRequired) {
//         if (field.type === "checkbox-group") {
//           if (!Array.isArray(formData[field.name]) || formData[field.name].length === 0) {
//             newErrors[field.name] = `${field.label} requires at least one selection`
//           }
//         } else if (!formData[field.name] && formData[field.name] !== false) {
//           newErrors[field.name] = `${field.label} is required`
//         }
//       }

//       if (field.validation) {
//         const value = formData[field.name]
//         if (value !== undefined && value !== null && value !== "") {
//           if (field.validation.min !== undefined && Number(value) < field.validation.min) {
//             newErrors[field.name] = `${field.label} must be at least ${field.validation.min}`
//           }
//           if (field.validation.max !== undefined && Number(value) > field.validation.max) {
//             newErrors[field.name] = `${field.label} must be at most ${field.validation.max}`
//           }
//         }
//       }
//     })

//     setErrors(newErrors)
//     if (Object.keys(newErrors).length > 0) {
//       toast({
//         title: "Validation Error",
//         description: "Please fill in all required fields.",
//         variant: "destructive",
//       })
//     }
//     return Object.keys(newErrors).length === 0
//   }

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()

//     if (!validateForm()) {
//       return
//     }

//     setLoading(true)
//     try {
//       await onSubmit(formData)
//       onOpenChange(false)
//     } catch (error) {
//       console.error("[v0] Form submission error:", error)
//       toast({
//         title: "Error",
//         description: (error as Error).message || "Failed to save record",
//         variant: "destructive",
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <Sheet open={open} onOpenChange={onOpenChange}>
//       <SheetContent side="right" className="w-full sm:max-w-2xl flex flex-col p-0">
//         <div className="px-6 pt-6 pb-4 border-b">
//           <SheetHeader className="p-0">
//             <SheetTitle className="text-xl">{title}</SheetTitle>
//           </SheetHeader>
//         </div>
//         <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
//           <div className="flex-1 overflow-y-auto px-4 py-3">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
//               {fields?.filter((f) => !f.readonly || mode === "update")
//                 .map((field) => {
//                   const fieldState = fieldStates[field.name]
//                   if (fieldState && !fieldState.visible) return null

//                   return (
//                     <SchemaField
//                       key={field.name}
//                       field={{
//                         ...field,
//                         required: fieldState?.required ?? field.required,
//                         readonly: fieldState?.disabled ?? field.readonly,
//                       }}
//                       value={formData[field.name]}
//                       onChange={(value) => setFormData({ ...formData, [field.name]: value })}
//                       error={errors[field.name]}
//                       disabled={loading}
//                       selectedRecord={formData}
//                       windowId={windowId}
//                     />
//                   )
//                 })}
//             </div>
//           </div>
//           <div className="px-6 py-4 border-t bg-background">
//             <SheetFooter>
//               <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
//                 Cancel
//               </Button>
//               <Button type="submit" disabled={loading}>
//                 {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
//                 {mode === "create" ? "Create" : "Update"}
//               </Button>
//             </SheetFooter>
//           </div>
//         </form>
//       </SheetContent>
//     </Sheet>

//   )
// }


"use client"

import * as React from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { SchemaField } from "@/components/schema-field"
import type { FieldDefinition, FieldDependency } from "@/lib/types/schema"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface SchemaFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  fields: FieldDefinition[]
  initialData?: any
  onSubmit: (data: any) => Promise<void>
  mode: "create" | "update"
  windowId: string
}

export function SchemaFormDialog({
  open,
  onOpenChange,
  title,
  fields,
  initialData,
  onSubmit,
  mode,
  windowId,
}: SchemaFormDialogProps) {
  const [formData, setFormData] = React.useState<any>({})
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [loading, setLoading] = React.useState(false)
  const [fieldStates, setFieldStates] = React.useState<
    Record<string, { visible: boolean; required: boolean; disabled: boolean }>
  >({})
  const { toast } = useToast()

  React.useEffect(() => {
    if (open) {
      if (mode === "update" && initialData) {
        setFormData(initialData)
      } else {
        const defaults: any = {}
        fields.forEach((field) => {
          if (field.defaultValue !== undefined) {
            defaults[field.name] = field.defaultValue
          } else if (field.type === "checkbox-group") {
            defaults[field.name] = []
          }
        })
        setFormData(defaults)
      }
      setErrors({})
      initializeFieldStates()
    }
  }, [open, mode, initialData, fields])

  React.useEffect(() => {
    updateFieldStates()
  }, [formData])

  const initializeFieldStates = () => {
    const states: Record<string, { visible: boolean; required: boolean; disabled: boolean }> = {}
    fields.forEach((field) => {
      states[field.name] = {
        visible: true,
        required: field.required || false,
        disabled: field.readonly || false,
      }
    })
    setFieldStates(states)
  }

  const updateFieldStates = () => {
    const newStates = { ...fieldStates }

    fields.forEach((field) => {
      if (field.dependencies && field.dependencies.length > 0) {
        field.dependencies.forEach((dep) => {
          const sourceValue = formData[dep.sourceField]
          const conditionMet = evaluateCondition(sourceValue, dep.condition)

          if (!newStates[field.name]) {
            newStates[field.name] = {
              visible: true,
              required: field.required || false,
              disabled: field.readonly || false,
            }
          }

          switch (dep.action) {
            case "show":
              newStates[field.name].visible = conditionMet
              break
            case "hide":
              newStates[field.name].visible = !conditionMet
              break
            case "require":
              newStates[field.name].required = conditionMet
              break
            case "optional":
              newStates[field.name].required = !conditionMet
              break
            case "enable":
              newStates[field.name].disabled = !conditionMet
              break
            case "disable":
              newStates[field.name].disabled = conditionMet
              break
          }
        })
      }
    })

    setFieldStates(newStates)
  }

  const evaluateCondition = (value: any, condition: FieldDependency["condition"]): boolean => {
    switch (condition.operator) {
      case "equals":
        return value === condition.value
      case "notEquals":
        return value !== condition.value
      case "in":
        return Array.isArray(condition.value) && condition.value.includes(value)
      case "notIn":
        return Array.isArray(condition.value) && !condition.value.includes(value)
      case "greaterThan":
        return Number(value) > Number(condition.value)
      case "lessThan":
        return Number(value) < Number(condition.value)
      default:
        return true
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    fields.forEach((field) => {
      const fieldState = fieldStates[field.name]
      if (!fieldState || !fieldState.visible) return

      const isRequired = fieldState.required
      if (isRequired) {
        if (field.type === "checkbox-group") {
          if (!Array.isArray(formData[field.name]) || formData[field.name].length === 0) {
            newErrors[field.name] = `${field.label} requires at least one selection`
          }
        } else if (!formData[field.name] && formData[field.name] !== false) {
          newErrors[field.name] = `${field.label} is required`
        }
      }

      if (field.validation) {
        const value = formData[field.name]
        if (value !== undefined && value !== null && value !== "") {
          if (field.validation.min !== undefined && Number(value) < field.validation.min) {
            newErrors[field.name] = `${field.label} must be at least ${field.validation.min}`
          }
          if (field.validation.max !== undefined && Number(value) > field.validation.max) {
            newErrors[field.name] = `${field.label} must be at most ${field.validation.max}`
          }
        }
      }
    })

    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
    }
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)
    try {
      await onSubmit(formData)
      onOpenChange(false)
    } catch (error) {
      console.error("[v0] Form submission error:", error)
      toast({
        title: "Error",
        description: (error as Error).message || "Failed to save record",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Group fields by `group` property
  const groupedFields = fields.reduce((acc, field) => {
    const group = field.group || "Ungrouped"
    acc[group] = acc[group] || []
    acc[group].push(field)
    return acc
  }, {} as Record<string, FieldDefinition[]>)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl flex flex-col p-0">
        <div className="px-6 pt-6 pb-4 border-b">
          <SheetHeader className="p-0">
            <SheetTitle className="text-xl">{title}</SheetTitle>
          </SheetHeader>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-4 py-3">
            {Object.entries(groupedFields).map(([groupName, groupFields]) => (
              <fieldset
                key={groupName}
                className={`border p-4 rounded-md ${groupName === "Ungrouped" ? "border-none p-0" : ""}`}
              >
                {groupName !== "Ungrouped" && (
                  <legend className="text-lg font-semibold px-2">{groupName}</legend>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
                  {groupFields
                    .filter((f) => (!f.readonly || mode === "update") && fieldStates[f.name]?.visible)
                    .map((field) => (
                      <SchemaField
                        key={field.name}
                        field={{
                          ...field,
                          required: fieldStates[field.name]?.required ?? field.required,
                          readonly: fieldStates[field.name]?.disabled ?? field.readonly,
                        }}
                        value={formData[field.name]}
                        onChange={(value) => setFormData({ ...formData, [field.name]: value })}
                        error={errors[field.name]}
                        disabled={loading}
                        selectedRecord={formData}
                        windowId={windowId}
                      />
                    ))}
                </div>
              </fieldset>
            ))}
          </div>
          <div className="px-6 py-4 border-t bg-background">
            <SheetFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mode === "create" ? "Create" : "Update"}
              </Button>
            </SheetFooter>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}


