import { Badge } from "@/components/ui/badge"
import { getStatusBadgeColor, type WorkflowStatus } from "@/lib/utils1/workflow"

interface StatusBadgeProps {
  status: WorkflowStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const colorClass = getStatusBadgeColor(status)

  return <Badge className={`${colorClass} text-white`}>{status.replace(/_/g, " ")}</Badge>
}
