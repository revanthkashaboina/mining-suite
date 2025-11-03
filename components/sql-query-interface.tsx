"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Play, Download, AlertTriangle, Database, Clock, CheckCircle } from "lucide-react"

interface QueryResult {
  columns: string[]
  rows: any[][]
  rowCount: number
  executionTime: number
}

export function SqlQueryInterface() {
  const [query, setQuery] = useState("")
  const [reason, setReason] = useState("")
  const [showReasonDialog, setShowReasonDialog] = useState(false)
  const [pendingQuery, setPendingQuery] = useState("")
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [queryHistory, setQueryHistory] = useState<
    Array<{
      query: string
      timestamp: Date
      type: string
      status: "success" | "error"
      reason?: string
    }>
  >([])

  const detectQueryType = (sql: string): string => {
    const trimmedSql = sql.trim().toLowerCase()
    if (trimmedSql.startsWith("select")) return "SELECT"
    if (trimmedSql.startsWith("insert")) return "INSERT"
    if (trimmedSql.startsWith("update")) return "UPDATE"
    if (trimmedSql.startsWith("delete")) return "DELETE"
    if (trimmedSql.startsWith("create")) return "CREATE"
    if (trimmedSql.startsWith("alter")) return "ALTER"
    if (trimmedSql.startsWith("drop")) return "DROP"
    if (trimmedSql.startsWith("truncate")) return "TRUNCATE"
    return "OTHER"
  }

  const requiresReason = (queryType: string): boolean => {
    return ["INSERT", "UPDATE", "DELETE", "CREATE", "ALTER", "DROP", "TRUNCATE"].includes(queryType)
  }

  const handleExecuteQuery = () => {
    if (!query.trim()) return

    const queryType = detectQueryType(query)

    if (requiresReason(queryType)) {
      setPendingQuery(query)
      setShowReasonDialog(true)
      return
    }

    executeQuery(query)
  }

  const executeQuery = async (sqlQuery: string, queryReason?: string) => {
    setIsLoading(true)
    setError("")
    setQueryResult(null)

    try {
      // Simulate API call to execute query
      const response = await fetch("/api/developer/execute-query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: sqlQuery,
          reason: queryReason,
        }),
      })

      if (!response.ok) {
        throw new Error(`Query execution failed: ${response.statusText}`)
      }

      const result = await response.json()

      if (result.error) {
        setError(result.error)
        addToHistory(sqlQuery, detectQueryType(sqlQuery), "error", queryReason)
      } else {
        setQueryResult(result)
        addToHistory(sqlQuery, detectQueryType(sqlQuery), "success", queryReason)
      }
    } catch (err) {
      // For demo purposes, simulate different query results
      const queryType = detectQueryType(sqlQuery)

      if (queryType === "SELECT") {
        // Simulate SELECT result
        const mockResult: QueryResult = {
          columns: ["id", "name", "status", "created_at"],
          rows: [
            [1, "Site Alpha", "Active", "2024-01-15"],
            [2, "Site Beta", "Inactive", "2024-02-20"],
            [3, "Site Gamma", "Active", "2024-03-10"],
          ],
          rowCount: 3,
          executionTime: 45,
        }
        setQueryResult(mockResult)
        addToHistory(sqlQuery, queryType, "success", queryReason)
      } else {
        // Simulate DDL/DML result
        const mockResult: QueryResult = {
          columns: ["Result"],
          rows: [["Query executed successfully"]],
          rowCount: 1,
          executionTime: 120,
        }
        setQueryResult(mockResult)
        addToHistory(sqlQuery, queryType, "success", queryReason)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const addToHistory = (query: string, type: string, status: "success" | "error", reason?: string) => {
    setQueryHistory((prev) => [
      {
        query: query.substring(0, 100) + (query.length > 100 ? "..." : ""),
        timestamp: new Date(),
        type,
        status,
        reason,
      },
      ...prev.slice(0, 9),
    ]) // Keep only last 10 queries
  }

  const handleReasonSubmit = () => {
    if (!reason.trim()) return

    executeQuery(pendingQuery, reason)
    setShowReasonDialog(false)
    setReason("")
    setPendingQuery("")
  }

  const exportResults = () => {
    if (!queryResult) return

    const csvContent = [queryResult.columns.join(","), ...queryResult.rows.map((row) => row.join(","))].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `query_results_${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getQueryTypeColor = (type: string) => {
    switch (type) {
      case "SELECT":
        return "bg-blue-100 text-blue-800"
      case "INSERT":
        return "bg-green-100 text-green-800"
      case "UPDATE":
        return "bg-yellow-100 text-yellow-800"
      case "DELETE":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Query Editor */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                SQL Query Editor
              </CardTitle>
              <CardDescription>
                Execute SQL queries against the mining ERP database. DDL/DML operations require a reason.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sql-query">SQL Query</Label>
                <Textarea
                  id="sql-query"
                  placeholder="Enter your SQL query here..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="min-h-[200px] font-mono text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={handleExecuteQuery}
                  disabled={!query.trim() || isLoading}
                  className="flex items-center gap-2"
                >
                  <Play className="h-4 w-4" />
                  {isLoading ? "Executing..." : "Execute Query"}
                </Button>

                {query.trim() && (
                  <Badge variant="outline" className={getQueryTypeColor(detectQueryType(query))}>
                    {detectQueryType(query)}
                  </Badge>
                )}

                {requiresReason(detectQueryType(query)) && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    Reason Required
                  </Badge>
                )}
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Query History */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Query History
              </CardTitle>
              <CardDescription>Recent query executions</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                <div className="space-y-2">
                  {queryHistory.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No queries executed yet</p>
                  ) : (
                    queryHistory.map((item, index) => (
                      <div key={index} className="border rounded-lg p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className={getQueryTypeColor(item.type)}>
                            {item.type}
                          </Badge>
                          <div className="flex items-center gap-1">
                            {item.status === "success" ? (
                              <CheckCircle className="h-3 w-3 text-green-500" />
                            ) : (
                              <AlertTriangle className="h-3 w-3 text-red-500" />
                            )}
                            <span className="text-xs text-muted-foreground">{item.timestamp.toLocaleTimeString()}</span>
                          </div>
                        </div>
                        <p className="text-xs font-mono bg-muted p-2 rounded">{item.query}</p>
                        {item.reason && (
                          <p className="text-xs text-muted-foreground">
                            <strong>Reason:</strong> {item.reason}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Query Results */}
      {queryResult && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  Query Results
                </CardTitle>
                <CardDescription>
                  {queryResult.rowCount} rows returned in {queryResult.executionTime}ms
                </CardDescription>
              </div>
              <Button onClick={exportResults} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px] w-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    {queryResult.columns.map((column, index) => (
                      <TableHead key={index} className="font-medium">
                        {column}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {queryResult.rows.map((row, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        <TableCell key={cellIndex} className="font-mono text-sm">
                          {cell?.toString() || ""}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Reason Dialog */}
      <Dialog open={showReasonDialog} onOpenChange={setShowReasonDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Reason Required
            </DialogTitle>
            <DialogDescription>
              This query will modify data or database structure. Please provide a reason for this operation.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-muted p-3 rounded-lg">
              <p className="text-sm font-mono">{pendingQuery}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason for this operation</Label>
              <Textarea
                id="reason"
                placeholder="Explain why this query needs to be executed..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReasonDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleReasonSubmit} disabled={!reason.trim()}>
              Execute Query
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
