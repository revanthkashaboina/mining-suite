"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface PurchaseOrderFormProps {
  onSubmit: (data: any) => void
  onCancel: () => void
  initialData?: any
  requisitionId?: string
}

export function PurchaseOrderForm({ onSubmit, onCancel, initialData, requisitionId }: PurchaseOrderFormProps) {
  const [formData, setFormData] = useState({
    requisitionId: requisitionId || initialData?.requisitionId || "",
    supplierId: initialData?.supplierId || "",
    supplierName: initialData?.supplierName || "",
    orderDate: initialData?.orderDate || new Date().toISOString().split("T")[0],
    deliveryDate: initialData?.deliveryDate || "",
    siteId: initialData?.siteId || "",
    totalAmount: initialData?.totalAmount || "",
    taxAmount: initialData?.taxAmount || "",
    paymentTerms: initialData?.paymentTerms || "",
    status: initialData?.status || "Draft",
    terms: initialData?.terms || "",
  })

  const [deliveryDate, setDeliveryDate] = useState<Date>()
  const [suppliers, setSuppliers] = useState([])

  useEffect(() => {
    fetchSuppliers()
  }, [])

  const fetchSuppliers = async () => {
    try {
      const response = await fetch("/api/procurement/suppliers")
      const result = await response.json()
      if (result.success) {
        setSuppliers(result.data)
      }
    } catch (error) {
      console.error("Error fetching suppliers:", error)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const grandTotal = Number.parseFloat(formData.totalAmount || "0") + Number.parseFloat(formData.taxAmount || "0")
    onSubmit({
      ...formData,
      deliveryDate: deliveryDate ? format(deliveryDate, "yyyy-MM-dd") : formData.deliveryDate,
      grandTotal,
      type: "orders",
    })
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSupplierChange = (supplierId: string) => {
    const supplier = suppliers.find((s: any) => s.id === supplierId)
    setFormData((prev) => ({
      ...prev,
      supplierId,
      supplierName: supplier?.name || "",
    }))
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{initialData ? "Edit Purchase Order" : "New Purchase Order"}</CardTitle>
        <CardDescription>
          {initialData ? "Update purchase order details" : "Create a new purchase order for supplier"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="requisitionId">Requisition ID</Label>
              <Input
                id="requisitionId"
                value={formData.requisitionId}
                onChange={(e) => handleChange("requisitionId", e.target.value)}
                placeholder="REQ-001"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier">Supplier</Label>
              <Select value={formData.supplierId} onValueChange={handleSupplierChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier: any) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="siteId">Delivery Site</Label>
              <Select value={formData.siteId} onValueChange={(value) => handleChange("siteId", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select site" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SITE-001">Site Alpha - Limestone</SelectItem>
                  <SelectItem value="SITE-002">Site Beta - Coal</SelectItem>
                  <SelectItem value="SITE-003">Site Gamma - Quarry</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Expected Delivery</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {deliveryDate ? format(deliveryDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={deliveryDate} onSelect={setDeliveryDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="totalAmount">Total Amount (₹)</Label>
              <Input
                id="totalAmount"
                type="number"
                value={formData.totalAmount}
                onChange={(e) => handleChange("totalAmount", e.target.value)}
                placeholder="0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taxAmount">Tax Amount (₹)</Label>
              <Input
                id="taxAmount"
                type="number"
                value={formData.taxAmount}
                onChange={(e) => handleChange("taxAmount", e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label>Grand Total (₹)</Label>
              <Input
                value={(
                  Number.parseFloat(formData.totalAmount || "0") + Number.parseFloat(formData.taxAmount || "0")
                ).toLocaleString()}
                disabled
                className="bg-muted"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="paymentTerms">Payment Terms</Label>
              <Select value={formData.paymentTerms} onValueChange={(value) => handleChange("paymentTerms", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select payment terms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Net 30">Net 30</SelectItem>
                  <SelectItem value="Net 45">Net 45</SelectItem>
                  <SelectItem value="Net 60">Net 60</SelectItem>
                  <SelectItem value="Advance">Advance</SelectItem>
                  <SelectItem value="COD">COD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleChange("status", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Sent to Supplier">Sent to Supplier</SelectItem>
                  <SelectItem value="Acknowledged">Acknowledged</SelectItem>
                  <SelectItem value="Partially Received">Partially Received</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="terms">Terms & Conditions</Label>
            <Textarea
              id="terms"
              value={formData.terms}
              onChange={(e) => handleChange("terms", e.target.value)}
              placeholder="Standard terms and conditions apply..."
              rows={3}
            />
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" className="flex-1">
              {initialData ? "Update Purchase Order" : "Create Purchase Order"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
