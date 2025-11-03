"use client"

import { Button } from "@/components/ui/button"
import { Trash2, Download, X, CheckCircle } from "lucide-react"

interface BulkActionToolbarProps {
  selectedCount: number
  onClearSelection: () => void
  onBulkDelete: () => void
  onBulkExport: () => void
  onBulkStatusChange?: (status: string) => void
  availableStatuses?: Array<{ label: string; value: string }>
}

export function BulkActionToolbar({
  selectedCount,
  onClearSelection,
  onBulkDelete,
  onBulkExport,
  onBulkStatusChange,
  availableStatuses,
}: BulkActionToolbarProps) {
  if (selectedCount === 0) return null

  return (
    <div className="flex items-center gap-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg mb-4">
      <span className="text-sm font-medium">
        {selectedCount} item{selectedCount > 1 ? "s" : ""} selected
      </span>

      <div className="flex-1" />

      <Button variant="outline" size="sm" onClick={onBulkExport}>
        <Download className="h-4 w-4 mr-2" />
        Export
      </Button>

      {availableStatuses && onBulkStatusChange && (
        <div className="flex gap-1">
          {availableStatuses.map((status) => (
            <Button key={status.value} variant="outline" size="sm" onClick={() => onBulkStatusChange(status.value)}>
              <CheckCircle className="h-4 w-4 mr-2" />
              {status.label}
            </Button>
          ))}
        </div>
      )}

      <Button variant="destructive" size="sm" onClick={onBulkDelete}>
        <Trash2 className="h-4 w-4 mr-2" />
        Delete
      </Button>

      <Button variant="ghost" size="sm" onClick={onClearSelection}>
        <X className="h-4 w-4" />
      </Button>
    </div>
  )
}
