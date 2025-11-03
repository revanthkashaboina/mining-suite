"use client"

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
} from "@tanstack/react-table"
import { useState } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { SchemaForm } from "@/components/schema-form"
import { Plus, Edit, Trash2 } from "lucide-react"

interface DataTableWithActionsProps {
  columns: any[]
  data: any[]
  schema: any[]
  onAdd: (data: any) => Promise<void>
  onEdit: (id: string, data: any) => Promise<void>
  onDelete: (id: string) => Promise<void>
  title: string
  addButtonText?: string
}

export function DataTableWithActions({
  columns,
  data,
  schema,
  onAdd,
  onEdit,
  onDelete,
  title,
  addButtonText = "Add Record",
}: DataTableWithActionsProps) {
  const [sorting, setSorting] = useState([])
  const [columnFilters, setColumnFilters] = useState([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  // Add action column to existing columns
  const columnsWithActions = [
    ...columns,
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleEdit(row.original)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(row.original.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const table = useReactTable({
    data,
    columns: columnsWithActions,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
  })

  const handleAdd = () => {
    setEditingItem(null)
    setIsSheetOpen(true)
  }

  const handleEdit = (item: any) => {
    setEditingItem(item)
    setIsSheetOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this record?")) {
      setIsLoading(true)
      try {
        await onDelete(id)
      } finally {
        setIsLoading(false)
      }
    }
  }

  const handleFormSubmit = async (formData: any) => {
    setIsLoading(true)
    try {
      if (editingItem) {
        await onEdit(editingItem.id, formData)
      } else {
        await onAdd(formData)
      }
      setIsSheetOpen(false)
      setEditingItem(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormCancel = () => {
    setIsSheetOpen(false)
    setEditingItem(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Input
          placeholder="Search all columns..."
          value={globalFilter ?? ""}
          onChange={(event) => setGlobalFilter(String(event.target.value))}
          className="max-w-sm"
        />
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground">
            {table.getFilteredRowModel().rows.length} of {table.getCoreRowModel().rows.length} row(s)
          </div>
          <Button onClick={handleAdd}>
            <Plus className="mr-2 h-4 w-4" />
            {addButtonText}
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columnsWithActions.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end space-x-2">
        <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
          Previous
        </Button>
        <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
          Next
        </Button>
      </div>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="w-[600px] sm:max-w-[600px]">
          <SheetHeader>
            <SheetTitle>{editingItem ? `Edit ${title}` : `Add New ${title}`}</SheetTitle>
            <SheetDescription>
              {editingItem
                ? `Update the ${title.toLowerCase()} details below.`
                : `Fill in the details to create a new ${title.toLowerCase()}.`}
            </SheetDescription>
          </SheetHeader>
          <div className="mt-6">
            <SchemaForm
              schema={schema}
              data={editingItem}
              onSubmit={handleFormSubmit}
              onCancel={handleFormCancel}
              title={editingItem ? `Edit ${title}` : `Add New ${title}`}
              isLoading={isLoading}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
