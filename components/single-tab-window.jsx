"use client"

import { useState, useCallback, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/data-table"
import { SchemaFormDialog } from "@/components/schema-form-dialog"
import { Plus, RefreshCw, Download, Printer,PlusIcon } from "lucide-react"
import { WindowDefinition, FilterCondition, SortCondition } from "@/lib/types/schema"
import { useToast } from "@/hooks/use-toast"
import { useDebounce } from "@/hooks/use-debounce"
// import { registerShortcuts } from "@/lib/utils/keyboard-shortcuts"
import { exportToCSV, printTable } from "@/lib/utils1/export"
import { BulkActionToolbar } from "@/components/bulk-action-toolbar"
import { TableSkeleton } from "@/components/loading-skeleton"
import { Card } from "@/components/ui/card"
import { SearchBar } from "@/components/search-bar"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useRouter, useSearchParams } from "next/navigation"



export function SingleTabWindow({ windowId, isChild = false }) {

  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const [windowDef, setWindowDef] = useState(null)
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState("create")
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [recordToDelete, setRecordToDelete] = useState(null)
  const [filters, setFilters] = useState({})
  const [sorts, setSorts] = useState([])
  const [selectedIds, setSelectedIds] = useState(new Set())
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  const debouncedFilters = useDebounce(filters, 300)

  const mainTab = windowDef?.tabs ? isChild ? windowDef.tabs[1] : windowDef.tabs[0] : null;

  const enrichedInitialData = useMemo(() => {
    if (!selectedRecord || !mainTab?.fields) return selectedRecord;

    const enriched = { ...selectedRecord };

    mainTab.fields.forEach((field) => {
      if (field.type === "select" && field.fkTable) {
        const relatedField = field.fkTable;
        if (selectedRecord[relatedField]) {
          enriched[field.name] = {
            label:
              selectedRecord[relatedField].name ||
              selectedRecord[relatedField][field.searchConfig?.displayField] ||
              "Unknown",
            value:
              selectedRecord[relatedField].id ||
              selectedRecord[relatedField][field.searchConfig?.valueField],
          };
        }
      }
    });

    return enriched;
  }, [selectedRecord, mainTab?.fields]); // use mainTab?.fields safely


  const fetchWindowDefinition = useCallback(async () => {
    try {
      const response = await fetch(`/api/windows/${windowId}/definition`);

      if (!response.ok) {
        console.error("Window definition fetch failed with status:", response.status);
        // Client components cannot call next/navigation.notFound() — do a client redirect instead
        router.push("/not-found");
        return;
      }

      const def = await response.json();
      console.log(def);
      setWindowDef(def);
    } catch (error) {
      console.error("[v0] Error fetching window definition:", error);
      toast({
        title: "Error",
        description: "Failed to load window definition",
        variant: "destructive",
      });
      router.push("/not-found"); // Redirect to 404 page (client-side)
    }
  }, [windowId, toast, router]);


  const fetchData = useCallback(async () => {
    if (!windowDef) return;

    setLoading(true);
    try {
      const mainTab = isChild ? windowDef.tabs[1] : windowDef.tabs[0];

      // 🧩 Prepare filter conditions
      const filterConditions = Object.entries(debouncedFilters)
        .filter(([_, value]) => value !== "")
        .map(([field, value]) => ({
          field,
          operator: "contains",
          value,
        }));

      // 🧩 Prepare request payload
      const requestBody = {
        windowId,
        tabId: mainTab.tabId,
      };

      if (filterConditions.length > 0) {
        requestBody.filters = filterConditions;
      }

      if (sorts.length > 0) {
        requestBody.sorts = sorts;
      }

      if (searchQuery) {
        requestBody.search = searchQuery;
      }

      if (isChild) {
        requestBody.parentKeyField = mainTab.parentKeyField;
        requestBody.parentKeyValue = id;
      }

      // 🧩 Fetch records with full body payload
      const response = await fetch(`/api/windows/${mainTab.tableName}/records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();
      console.log(result);

      setData(result.data || []);
    } catch (error) {
      console.error("[v0] Error fetching data:", error);
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [windowId, windowDef, debouncedFilters, sorts, searchQuery, toast]);


  useEffect(() => {
    fetchWindowDefinition()
  }, [fetchWindowDefinition])

  useEffect(() => {
    if (windowDef) {
      fetchData()
    }
  }, [windowDef, fetchData])



  const handleCreate = () => {
    if (windowDef?.tabs.length > 1 && !mainTab?.parentTabId) {
      router.push(`/window/${windowId}/new`)
      return;
    }
    setDialogMode("create")
    setSelectedRecord(null)
    setDialogOpen(true)
  }

  const handleEdit = (record) => {
    if (windowDef?.tabs.length > 1 && !mainTab?.parentTabId) {
      router.push(`/window/${windowId}/${record.id}`)
      return;
    }
    setDialogMode("update")
    const fullRecord = data.find(
      (item) => item[mainTab.primaryKey] === record[mainTab.primaryKey]
    );

    setSelectedRecord(fullRecord || record);
    setDialogOpen(true)
  }

  const handleDelete = (record) => {
    setRecordToDelete(record)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!windowDef || !recordToDelete) return

    const mainTab = isChild ? windowDef.tabs[1] : windowDef.tabs[0]
    try {
      const response = await fetch("/api/delete-tab-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          windowId,
          tabId: mainTab.tabId,
          id: recordToDelete[mainTab.primaryKey],
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Record deleted successfully",
        })
        fetchData()
      } else {
        const error = await response.json()
        throw new Error(error.error || "Delete failed")
      }
    } catch (error) {
      console.error("[v0] Error deleting record:", error)
      toast({
        title: "Error",
        description: (error).message || "Failed to delete record",
        variant: "destructive",
      })
    } finally {
      setDeleteDialogOpen(false)
      setRecordToDelete(null)
    }
  }

  const handleSubmit = async (formData) => {
    console.log(formData)
    if (!windowDef) return

    const mainTab = isChild ? windowDef.tabs[1] : windowDef.tabs[0]

    // 🔹 Step 1: Extract the field names from windowDef
    const allowedFields = mainTab.fields.map((f) => f.name);

    // 🔹 Step 2: Filter formData to include only allowed fields
    const filteredData = {};
    Object.keys(formData).forEach((key) => {
      if (allowedFields.includes(key)) {
        filteredData[key] = formData[key];
      }
    });

    console.log("Filtered data to submit:", filteredData);
    const id = formData.id
    try {
      let url;
      if (id) {
        url = `/api/windows/${mainTab.tableName}/records/${id}`;
      } else {
        url = `/api/windows/${mainTab.tableName}/records`;
      }
      const response = await fetch(url, {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          windowId,
          tabId: mainTab.tabId,
          data: filteredData,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: `Record ${dialogMode === "create" ? "created" : "updated"} successfully`,
        })
        fetchData()
      } else {
        const error = await response.json()
        throw new Error(error.error || "Submit failed")
      }
    } catch (error) {
      console.error("[v0] Error submitting form:", error)
      toast({
        title: "Error",
        description: (error).message || "Failed to save record",
        variant: "destructive",
      })
      throw error
    }
  }

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }))
  }

  const handleSortChange = (newSorts) => {
    setSorts(newSorts)
  }
  console.log(windowDef)
  const handleBulkDelete = async () => {
    if (!windowDef || selectedIds.size === 0) return

    const mainTab = isChild ? windowDef.tabs[1] : windowDef.tabs[0]
    try {
      const response = await fetch("/api/bulk-operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operation: "delete",
          windowId,
          tabId: mainTab.tabId,
          ids: Array.from(selectedIds),
        }),
      })

      if (response.ok) {
        const result = await response.json()
        toast({
          title: "Success",
          description: result.message,
        })
        setSelectedIds(new Set())
        fetchData()
      } else {
        throw new Error("Bulk delete failed")
      }
    } catch (error) {
      console.error("[v0] Error in bulk delete:", error)
      toast({
        title: "Error",
        description: "Failed to delete records",
        variant: "destructive",
      })
    }
  }

  const handleBulkExport = () => {
    const mainTab = isChild ? windowDef.tabs[1] : windowDef.tabs[0]
    if (!mainTab) return

    const selectedData = data.filter((record) => selectedIds.has(record[mainTab.primaryKey]))
    const exportData = selectedData.length > 0 ? selectedData : data

    exportToCSV(exportData, `${windowId}_export_${new Date().toISOString().split("T")[0]}`)
    toast({
      title: "Success",
      description: `Exported ${exportData.length} records`,
    })
  }

  const handlePrint = () => {
    if (!windowDef) return
    printTable(windowDef.windowName, data)
  }

  const handleSearch = (query) => {
    setSearchQuery(query)
    setCurrentPage(1)
  }

  if (!windowDef) {
    return (
      <div className="w-full h-full p-1 md:py-4 md:px-2 space-y-2">
        <TableSkeleton />
      </div>
    )
  }

  return (
    <div className="w-full h-full p-1 md:py-3 md:px-2 space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {!isChild && <div>
          <h1 className="text-xl font-bold tracking-tight">{windowDef.windowName}</h1>
          {/* <p className="text-muted-foreground">Manage {windowDef.windowName.toLowerCase()} records</p> */}
        </div>}
        <div className="flex items-center gap-2">
          {!isChild &&
            <div className="space-x-2">
              <Button className="cursor-pointer" variant="outline" size="icon" onClick={()=>router.push(`/window/data-entry?windowId=${windowId}`)} title="Bulk Load">
                <PlusIcon className="h-4 w-4" />
              </Button>
              {/* <Button className="cursor-pointer" variant="outline" size="icon" onClick={handlePrint} title="Print">
                <Printer className="h-4 w-4" />
              </Button>
              <Button className="cursor-pointer" variant="outline" size="icon" onClick={handleBulkExport} title="Export All">
                <Download className="h-4 w-4" />
              </Button> */}
              <Button className="cursor-pointer" variant="outline" size="icon" onClick={fetchData} disabled={loading} title="Refresh (Ctrl+R)">
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          }
          {windowDef.permissions?.create && (
            <Button className="cursor-pointer" onClick={handleCreate} title="New Record (Ctrl+N)">
              <Plus className="h-4 w-4 mr-2" />
              New {mainTab.tabName}
            </Button>
          )}
        </div>
      </div>

      <BulkActionToolbar
        selectedCount={selectedIds.size}
        onClearSelection={() => setSelectedIds(new Set())}
        onBulkDelete={handleBulkDelete}
        onBulkExport={handleBulkExport}
      />
      <Card className="border-border rounded-sm px-2 py-3 gap-2">
        <SearchBar onSearch={handleSearch} placeholder={`Search ${mainTab?.tabName}..`} />


        <div className="w-full overflow-x-auto">
          {loading ? (
            <TableSkeleton />
          ) : (
            <DataTable
              fields={mainTab.fields}
              data={data}
              onEdit={handleEdit}
              onDelete={handleDelete}
              primaryKey={mainTab.primaryKey}
              onFilterChange={handleFilterChange}
              onSortChange={handleSortChange}
              filters={filters}
              sorts={sorts}
              selectable={true}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
            />
          )}
        </div>
      </Card>

      <SchemaFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={`${dialogMode === "create" ? "Create" : "Edit"} ${mainTab?.tabName}`}
        fields={mainTab?.fields}
        initialData={enrichedInitialData}
        onSubmit={handleSubmit}
        mode={dialogMode}
        windowId={windowId}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
