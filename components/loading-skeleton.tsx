import { Skeleton } from "@/components/ui/skeleton"

export function TableSkeleton() {
  return (
    <div className="space-y-10">
      <div className="flex gap-2">
        <Skeleton className="h-10 w-full bg-gray-400" />
        {/* <Skeleton className="h-10 w-32 bg-gray-400" /> */}
      </div>
      <div  className="flex gap-2 flex-col border rounded-md p-4">
      {Array.from({ length: 7 }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full bg-gray-400" />
      ))}
      </div>
    </div>
  )
}

export function FormSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  )
}
