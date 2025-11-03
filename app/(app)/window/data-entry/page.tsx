"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { TableSkeleton } from "@/components/loading-skeleton"
import {BulkDataEntry} from "@/components/bulk-data"

function BulkDataEntryContent() {
  const searchParams = useSearchParams()
  const windowId = searchParams.get("windowId")

  if (!windowId) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-destructive">Missing Window ID</h2>
        </div>
      </div>
    )
  }

  return <BulkDataEntry windowId={windowId} />
}

export default function BulkDataEntryPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <BulkDataEntryContent />
    </Suspense>
  )
}