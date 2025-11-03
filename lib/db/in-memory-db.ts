// In-memory database implementation

type TableData = Record<string, any[]>

class InMemoryDatabase {
  private data: Record<string, TableData> = {}
  private idCounters: Record<string, number> = {}

  constructor() {
    this.initializeData()
  }

  private initializeData() {
    // Initialize categories
    this.data["categories"] = [
      {
        category_id: "1",
        category_code: "CAT001",
        category_name: "Electronics",
        description: "Electronic items and components",
        is_active: true,
      },
      {
        category_id: "2",
        category_code: "CAT002",
        category_name: "Office Supplies",
        description: "Office and stationery items",
        is_active: true,
      },
      {
        category_id: "3",
        category_code: "CAT003",
        category_name: "Furniture",
        description: "Office and home furniture",
        is_active: true,
      },
    ]
    this.idCounters["categories"] = 4

    // Initialize items
    this.data["items"] = [
      {
        item_id: "1",
        item_code: "ITEM001",
        item_name: "Laptop Dell XPS 15",
        description: "High-performance laptop for business use",
        category_id: "1",
        unit_price: 1299.99,
        stock_uom: "EA",
        quantity_on_hand: 15,
        reorder_level: 5,
        last_purchase_date: "2025-01-15",
        is_active: true,
      },
      {
        item_id: "2",
        item_code: "ITEM002",
        item_name: "Wireless Mouse",
        description: "Ergonomic wireless mouse",
        category_id: "1",
        unit_price: 29.99,
        stock_uom: "EA",
        quantity_on_hand: 45,
        reorder_level: 20,
        last_purchase_date: "2025-01-10",
        is_active: true,
      },
      {
        item_id: "3",
        item_code: "ITEM003",
        item_name: "Office Chair",
        description: "Ergonomic office chair with lumbar support",
        category_id: "3",
        unit_price: 249.99,
        stock_uom: "EA",
        quantity_on_hand: 8,
        reorder_level: 3,
        last_purchase_date: "2025-01-05",
        is_active: true,
      },
      {
        item_id: "4",
        item_code: "ITEM004",
        item_name: "A4 Paper Ream",
        description: "White A4 paper, 500 sheets",
        category_id: "2",
        unit_price: 5.99,
        stock_uom: "EA",
        quantity_on_hand: 120,
        reorder_level: 50,
        last_purchase_date: "2025-01-20",
        is_active: true,
      },
    ]
    this.idCounters["items"] = 5

    // Initialize suppliers
    this.data["suppliers"] = [
      {
        supplier_id: "1",
        supplier_code: "SUP001",
        supplier_name: "Tech Solutions Inc",
        contact_person: "John Smith",
        email: "john@techsolutions.com",
        phone: "+1-555-0101",
        address: "123 Tech Street, Silicon Valley, CA 94025",
        payment_terms: "NET30",
        credit_limit: 50000,
        is_active: true,
      },
      {
        supplier_id: "2",
        supplier_code: "SUP002",
        supplier_name: "Office Depot",
        contact_person: "Sarah Johnson",
        email: "sarah@officedepot.com",
        phone: "+1-555-0102",
        address: "456 Office Ave, New York, NY 10001",
        payment_terms: "NET60",
        credit_limit: 25000,
        is_active: true,
      },
    ]
    this.idCounters["suppliers"] = 3

    // Initialize customers
    this.data["customers"] = [
      {
        customer_id: "1",
        customer_code: "CUST001",
        customer_name: "ABC Corporation",
        contact_person: "Michael Brown",
        email: "michael@abccorp.com",
        phone: "+1-555-0201",
        address: "789 Business Blvd, Chicago, IL 60601",
        customer_type: "CORPORATE",
        credit_limit: 100000,
        is_active: true,
      },
      {
        customer_id: "2",
        customer_code: "CUST002",
        customer_name: "XYZ Retail",
        contact_person: "Emily Davis",
        email: "emily@xyzretail.com",
        phone: "+1-555-0202",
        address: "321 Retail Road, Los Angeles, CA 90001",
        customer_type: "WHOLESALE",
        credit_limit: 50000,
        is_active: true,
      },
    ]
    this.idCounters["customers"] = 3

    // Initialize warehouses
    this.data["warehouses"] = [
      {
        warehouse_id: "1",
        warehouse_code: "WH001",
        warehouse_name: "Main Warehouse",
        location: "New Jersey",
        manager: "Robert Wilson",
        is_active: true,
      },
      {
        warehouse_id: "2",
        warehouse_code: "WH002",
        warehouse_name: "West Coast Warehouse",
        location: "California",
        manager: "Jennifer Martinez",
        is_active: true,
      },
    ]
    this.idCounters["warehouses"] = 3

    // Initialize purchase orders
    this.data["purchase_order_header"] = [
      {
        po_id: "1",
        po_number: "PO-2025-001",
        po_date: "2025-01-15",
        supplier_id: "1",
        warehouse_id: "1",
        expected_delivery_date: "2025-01-25",
        status: "APPROVED",
        total_amount: 2629.97,
        notes: "Urgent order for new office setup",
        created_at: "2025-01-15T10:30:00Z",
      },
      {
        po_id: "2",
        po_number: "PO-2025-002",
        po_date: "2025-01-20",
        supplier_id: "2",
        warehouse_id: "1",
        expected_delivery_date: "2025-02-01",
        status: "DRAFT",
        total_amount: 599.96,
        notes: "Office supplies restock",
        created_at: "2025-01-20T14:15:00Z",
      },
      {
        po_id: "3",
        po_number: "PO-2025-003",
        po_date: "2025-01-22",
        supplier_id: "1",
        warehouse_id: "2",
        expected_delivery_date: "2025-02-05",
        status: "RECEIVED",
        total_amount: 3899.97,
        notes: "West coast warehouse equipment",
        created_at: "2025-01-22T09:00:00Z",
      },
    ]
    this.idCounters["purchase_order_header"] = 4

    this.data["purchase_order_lines"] = [
      {
        po_line_id: "1",
        po_id: "1",
        line_number: 1,
        item_id: "1",
        quantity: 2,
        unit_price: 1299.99,
        line_total: 2599.98,
        notes: "",
      },
      {
        po_line_id: "2",
        po_id: "1",
        line_number: 2,
        item_id: "2",
        quantity: 1,
        unit_price: 29.99,
        line_total: 29.99,
        notes: "",
      },
    ]
    this.idCounters["purchase_order_lines"] = 3

    // Initialize goods receipts
    this.data["goods_receipt_header"] = []
    this.idCounters["goods_receipt_header"] = 1
    this.data["goods_receipt_lines"] = []
    this.idCounters["goods_receipt_lines"] = 1

    // Initialize payments
    this.data["payment_header"] = []
    this.idCounters["payment_header"] = 1
    this.data["payment_lines"] = []
    this.idCounters["payment_lines"] = 1

    // Initialize invoices
    this.data["invoice_header"] = [
      {
        invoice_id: "1",
        invoice_number: "INV-2025-001",
        invoice_date: "2025-01-18",
        customer_id: "1",
        status: "SENT",
        total_amount: 15000.0,
        payment_status: "PENDING",
        due_date: "2025-02-17",
        created_at: "2025-01-18T11:00:00Z",
      },
      {
        invoice_id: "2",
        invoice_number: "INV-2025-002",
        invoice_date: "2025-01-25",
        customer_id: "2",
        status: "SENT",
        total_amount: 8500.0,
        payment_status: "PAID",
        due_date: "2025-02-24",
        created_at: "2025-01-25T15:30:00Z",
      },
      {
        invoice_id: "3",
        invoice_number: "INV-2025-003",
        invoice_date: "2025-01-28",
        customer_id: "1",
        status: "DRAFT",
        total_amount: 12000.0,
        payment_status: "PENDING",
        due_date: "2025-02-27",
        created_at: "2025-01-28T10:00:00Z",
      },
    ]
    this.idCounters["invoice_header"] = 4
    this.data["invoice_lines"] = []
    this.idCounters["invoice_lines"] = 1

    // Initialize stock adjustments
    this.data["stock_adjustment_header"] = []
    this.idCounters["stock_adjustment_header"] = 1
    this.data["stock_adjustment_lines"] = []
    this.idCounters["stock_adjustment_lines"] = 1
  }

  // Get all records from a table
  getAll(tableName: string): any[] {
    return this.data[tableName] || []
  }

  // Get a single record by ID
  getById(tableName: string, idField: string, id: string | number): any {
    const table = this.data[tableName] || []
    return table.find((record) => record[idField] === String(id))
  }

  // Get records by parent ID (for lines tables)
  getByParentId(tableName: string, parentField: string, parentId: string | number): any[] {
    const table = this.data[tableName] || []
    return table.filter((record) => record[parentField] === String(parentId))
  }

  // Search records
  search(tableName: string, searchFields: string[], searchTerm: string): any[] {
    const table = this.data[tableName] || []
    const lowerSearchTerm = searchTerm.toLowerCase()

    return table.filter((record) =>
      searchFields.some((field) =>
        String(record[field] || "")
          .toLowerCase()
          .includes(lowerSearchTerm),
      ),
    )
  }

  // Insert a new record
  insert(tableName: string, record: any, idField: string): any {
    if (!this.data[tableName]) {
      this.data[tableName] = []
      this.idCounters[tableName] = 1
    }

    const newId = String(this.idCounters[tableName]++)
    const newRecord = { ...record, [idField]: newId }
    this.data[tableName].push(newRecord)
    return newRecord
  }

  // Update an existing record
  update(tableName: string, idField: string, id: string | number, updates: any): any {
    const table = this.data[tableName] || []
    const index = table.findIndex((record) => record[idField] === String(id))

    if (index === -1) {
      throw new Error(`Record not found in ${tableName} with ${idField}=${id}`)
    }

    table[index] = { ...table[index], ...updates }
    return table[index]
  }

  // Delete a record
  delete(tableName: string, idField: string, id: string | number): boolean {
    const table = this.data[tableName] || []
    const index = table.findIndex((record) => record[idField] === String(id))

    if (index === -1) {
      return false
    }

    table.splice(index, 1)
    return true
  }

  // Delete records by parent ID (for cascading deletes)
  deleteByParentId(tableName: string, parentField: string, parentId: string | number): number {
    const table = this.data[tableName] || []
    const initialLength = table.length
    this.data[tableName] = table.filter((record) => record[parentField] !== String(parentId))
    return initialLength - this.data[tableName].length
  }
}

// Singleton instance
export const db = new InMemoryDatabase()
