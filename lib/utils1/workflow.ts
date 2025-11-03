// Workflow management utilities

export type WorkflowStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "APPROVED"
  | "COMPLETED"
  | "CANCELLED"
  | "POSTED"
  | "SENT"
  | "PAID"
  | "OVERDUE"
  | "RECEIVED"

export interface WorkflowTransition {
  from: WorkflowStatus[]
  to: WorkflowStatus
  label: string
  requiresApproval?: boolean
}

export interface WorkflowHistory {
  id: string
  record_id: string
  window_id: string
  from_status: WorkflowStatus
  to_status: WorkflowStatus
  changed_by: string
  changed_at: string
  notes?: string
}

// Define allowed transitions for each window type
export const WORKFLOW_TRANSITIONS: Record<string, WorkflowTransition[]> = {
  purchase_orders: [
    { from: ["DRAFT"], to: "SUBMITTED", label: "Submit for Approval" },
    { from: ["SUBMITTED"], to: "APPROVED", label: "Approve", requiresApproval: true },
    { from: ["SUBMITTED", "APPROVED"], to: "DRAFT", label: "Return to Draft" },
    { from: ["APPROVED"], to: "RECEIVED", label: "Mark as Received" },
    { from: ["DRAFT", "SUBMITTED"], to: "CANCELLED", label: "Cancel" },
  ],
  goods_receipts: [
    { from: ["DRAFT"], to: "POSTED", label: "Post Receipt" },
    { from: ["DRAFT"], to: "CANCELLED", label: "Cancel" },
  ],
  payments: [
    { from: ["DRAFT"], to: "POSTED", label: "Post Payment" },
    { from: ["DRAFT"], to: "CANCELLED", label: "Cancel" },
  ],
  invoices: [
    { from: ["DRAFT"], to: "SENT", label: "Send to Customer" },
    { from: ["SENT"], to: "PAID", label: "Mark as Paid" },
    { from: ["SENT"], to: "OVERDUE", label: "Mark as Overdue" },
    { from: ["DRAFT", "SENT"], to: "CANCELLED", label: "Cancel" },
  ],
  stock_adjustments: [
    { from: ["DRAFT"], to: "POSTED", label: "Post Adjustment" },
    { from: ["DRAFT"], to: "CANCELLED", label: "Cancel" },
  ],
}

export function getAvailableTransitions(windowId: string, currentStatus: WorkflowStatus): WorkflowTransition[] {
  const transitions = WORKFLOW_TRANSITIONS[windowId] || []
  return transitions.filter((t) => t.from.includes(currentStatus))
}

export function canEditRecord(windowId: string, status: WorkflowStatus): boolean {
  // Only DRAFT records can be edited
  return status === "DRAFT"
}

export function getStatusBadgeColor(status: WorkflowStatus): string {
  const colors: Record<WorkflowStatus, string> = {
    DRAFT: "bg-gray-500",
    SUBMITTED: "bg-blue-500",
    APPROVED: "bg-green-500",
    COMPLETED: "bg-green-600",
    CANCELLED: "bg-red-500",
    POSTED: "bg-green-500",
    SENT: "bg-blue-500",
    PAID: "bg-green-500",
    OVERDUE: "bg-red-500",
    RECEIVED: "bg-green-600",
  }
  return colors[status] || "bg-gray-500"
}
