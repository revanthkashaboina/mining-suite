"use client"

import { useState, useEffect, useCallback } from "react"
import { Button, Select, Input, DatePicker, Table, Checkbox, Modal, message } from "antd"
import { SaveOutlined, PlusOutlined, DeleteOutlined, DownloadOutlined, LeftOutlined } from "@ant-design/icons"
import { useRouter } from "next/navigation"
import { ConfigProvider } from 'antd';

export function BulkDataEntry({ windowId }) {
  const router = useRouter()
  const { Option } = Select
  const [windowDef, setWindowDef] = useState(null)
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [showBulkLoadDialog, setShowBulkLoadDialog] = useState(false)
  const [vehicles, setVehicles] = useState([])
  const [selectedVehicles, setSelectedVehicles] = useState([])
  const [selectAllVehicles, setSelectAllVehicles] = useState(false)
  const [selectedDate, setSelectedDate] = useState(null)

  const mainTab = windowDef?.tabs ? windowDef.tabs[0] : null
  const visibleFields = mainTab?.fields || []

  /** Fetch window definition */
  const fetchWindowDefinition = useCallback(async () => {
    try {
      const res = await fetch(`/api/windows/${windowId}/definition`)
      if (!res.ok) throw new Error("Failed to load window definition")
      const def = await res.json()
      setWindowDef(def)
    } catch (err) {
      console.error(err)
      message.error("Failed to load window definition")
      router.push("/not-found")
    } finally {
      setLoading(false)
    }
  }, [windowId, router])

  /** Fetch vehicles */
  const fetchVehicles = useCallback(async () => {
    try {
      const res = await fetch("/api/windows/vehicle/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
      if (!res.ok) throw new Error("Failed to fetch vehicles")
      const data = await res.json()
      return data.data || []
    } catch (err) {
      console.error(err)
      message.error("Failed to load vehicles")
      return []
    }
  }, [])

  useEffect(() => {
    fetchWindowDefinition()
  }, [fetchWindowDefinition])

  const fetchAllLookupOptions = async (fields) => {
  const options = {};

  for (const field of fields) {
    if (field.type === "lookup" && field.fkTable) {
      try {
       const res = await fetch(
            `/api/windows/location/records`,{
                method: 'POST',
                body: JSON.stringify({}),
            }
          )
        const json = await res.json();
        options[field.name] = json.data || [];
      } catch (err) {
        console.error(`Failed to fetch lookup options for ${field.name}`, err);
        options[field.name] = [];
      }
    }
  }

  return options;
};

const addNewRow = useCallback(async () => {
  if (!mainTab) return;

  // Fetch lookup options once
  const lookupOptions = await fetchAllLookupOptions(mainTab.fields);

  const newRow = { key: `temp_${Date.now()}` };

  mainTab.fields.forEach((field) => {
    if (field.type === "lookup") {
      newRow[field.name] = null; // default value
      newRow[field.name + "_options"] = lookupOptions[field.name] || [];
    } else if (field.type === "date" && selectedDate) {
      newRow[field.name] = selectedDate.format("YYYY-MM-DD");
    } else if (field.defaultValue !== undefined) {
      newRow[field.name] = field.defaultValue;
    } else if (["number", "integer", "decimal"].includes(field.type)) {
      newRow[field.name] = 0;
    } else {
      newRow[field.name] = "";
    }
  });

  setRows((prev) => [...prev, newRow]);
}, [mainTab, selectedDate]);


  const deleteRow = (key) => {
    setRows((prev) => prev.filter((row) => row.key !== key))
  }

  const handleVehicleSelect = (vehicleId) => {
    setSelectedVehicles((prev) => {
      if (prev.find((v) => v.id === vehicleId)) {
        return prev.filter((v) => v.id !== vehicleId)
      } else {
        const vehicle = vehicles.find((v) => v.id === vehicleId)
        return vehicle ? [...prev, vehicle] : prev
      }
    })
  }

  const handleSelectAllVehicles = () => {
    setSelectAllVehicles(!selectAllVehicles)
    setSelectedVehicles(!selectAllVehicles ? vehicles : [])
  }

  const loadBulkRecords = async () => {
    if (!mainTab) return;

    if (!selectedDate) {
      return message.warning("Please select a date");
    }

    const vehiclesToLoad = selectAllVehicles ? vehicles : selectedVehicles;
    if (!vehiclesToLoad.length) {
      return message.warning("Please select at least one vehicle");
    }

    // Fetch lookup options once so they can be attached to each new row
    const lookupOptions = await fetchAllLookupOptions(mainTab.fields);

    // Generate new rows for selected vehicles
    const newRows = vehiclesToLoad.map((v) => {
      const newRow = { key: `temp_${Date.now()}_${v.id}` };

      mainTab.fields.forEach((field) => {
        // Vehicle ID field
        if (field.name === "vehicle_id") {
          newRow[field.name] = v.id;
          newRow["vehicle_name"] = v.name || v.registration_no;
        }
        // Vehicle name field
        else if (field.name === "vehicle") {
          newRow[field.name] = v.name || v.registration_no;
        }
        // Date field
        else if (field.type === "date") {
          newRow[field.name] = selectedDate.format("YYYY-MM-DD");
        }
        // Lookup fields: attach options for the select control
        else if (field.type === "lookup") {
          newRow[field.name] = null;
          newRow[field.name + "_options"] = lookupOptions[field.name] || [];
        }
        // Default values
        else if (field.defaultValue !== undefined) {
          newRow[field.name] = field.defaultValue;
        }
        // Numeric fields
        else if (["number", "integer", "decimal"].includes(field.type)) {
          newRow[field.name] = 0;
        }
        // Other fields
        else {
          newRow[field.name] = "";
        }
      });

      return newRow;
    });

    // Update state
    setRows(newRows);
    setShowBulkLoadDialog(false);
    setSelectedVehicles([]);
    setSelectAllVehicles(false);
  };


const saveAll = async () => {
  if (!mainTab || !rows.length) return;
  if (!selectedDate) return message.warning("Please select a date");

  try {
    const allowedFields = mainTab.fields.map((f) => f.name);

    // Prepare all rows
    const payload = rows.map((row) => {
      const filteredData = {};
      Object.keys(row).forEach((key) => {
        if (key === "id") return; // remove id field
        if (allowedFields.includes(key)) {
          const fieldDef = mainTab.fields.find((f) => f.name === key);
          if (fieldDef?.type === "date") {
            filteredData[key] = selectedDate.format("YYYY-MM-DD");
          } else {
            filteredData[key] = row[key];
          }
        }
      });
      return filteredData;
    });

    // POST all rows at once
    const res = await fetch(`/api/windows/${mainTab.tableName}/records`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        windowId,
        tabId: mainTab.tabId,
        data: payload,
      }),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Failed to save records");
    }

    message.success(`Saved ${rows.length} records successfully`);
    setRows([]);
    router.back();
  } catch (err) {
    console.error(err);
    message.error(err.message || "Failed to save records");
  }
};


const excludedColumns = ["id", "material_id"];
  /** Generate AntD columns dynamically */
  const columns = [
    ...visibleFields
    .filter((field) => !excludedColumns.includes(field.name))
    .map((field) => ({
      title: field.label,
      dataIndex: field.name,
      key: field.name,
      width: field.columnWidth || 120,
      render: (value, record) => {
        // Auto-populate date field with selectedDate
        if (field.type === "date" && selectedDate) {
          value = selectedDate.format("YYYY-MM-DD");
        }

        if (field.name === "vehicle_id") return record.vehicle_name || "-";

        if (field.type === "lookup") {
  return (
    <Select
      value={value}
      placeholder={field.placeholder || "Select"}
      showSearch
      style={{ width: "100%" }}
      optionFilterProp="children"
      onChange={(val) => {
        const updatedRows = [...rows];
        updatedRows.find((r) => r.key === record.key)[field.name] = val;
        setRows(updatedRows);
      }}
    >
      {record[field.name + "_options"]?.map((opt) => (
        <Select.Option key={opt[field.searchConfig.valueField]} value={opt[field.searchConfig.valueField]}>
          {opt[field.searchConfig.displayField]}
        </Select.Option>
      ))}
    </Select>
  );
}




        return (
          <Input
            value={value}
            onChange={(e) => {
              const updatedRows = [...rows];
              updatedRows.find((r) => r.key === record.key)[field.name] = e.target.value;
              setRows(updatedRows);
            }}
          />
        );
      },
    })),
    {
      title: "Actions",
      key: "actions",
      width: 80,
      render: (_, record) => (
        <Button
          type="text"
          icon={<DeleteOutlined />}
          onClick={() => deleteRow(record.key)}
        />
      ),
    },
  ];


  return (
    <div className="p-4 space-y-4">
      <div className="flex gap-2">
        <Button icon={<LeftOutlined />} onClick={() => router.back()}>
          {/* Add Row */}
        </Button>
        <Button
          icon={<DownloadOutlined />}
          onClick={async () => {
            setShowBulkLoadDialog(true)
            if (!vehicles.length) setVehicles(await fetchVehicles())
          }}
        >
          Load Records
        </Button>
        <Button icon={<PlusOutlined />} onClick={addNewRow}>
          Add Row
        </Button>
        <Button icon={<SaveOutlined />} onClick={saveAll} disabled={!rows.length}>
          Save All ({rows.length})
        </Button>
      </div>

      {/* Bulk Load Modal */}
      <Modal
        title="Load Records"
        open={showBulkLoadDialog}
        onCancel={() => setShowBulkLoadDialog(false)}
        onOk={loadBulkRecords}
        okText="Load Records"
        cancelText="Cancel"
        centered
        width={500}
      >
        <div className="mb-4">
          <label>Date</label>
          <DatePicker
            value={selectedDate}
            onChange={(date) => setSelectedDate(date)}
            style={{ width: "100%" }}
          />
        </div>

        <div className="mb-4">
          <label>Vehicle</label>
          <Select
            mode="multiple" // change to single select if needed
            value={selectAllVehicles ? vehicles.map(v => v.id) : selectedVehicles.map(v => v.id)}
            onChange={(selectedIds) => {
              if (selectedIds.includes("select-all")) {
                setSelectAllVehicles(!selectAllVehicles)
                setSelectedVehicles(!selectAllVehicles ? vehicles : [])
              } else {
                setSelectedVehicles(vehicles.filter((v) => selectedIds.includes(v.id)))
                setSelectAllVehicles(false)
              }
            }}
            placeholder="Select vehicle(s)"
            style={{ width: "100%" }}
            optionLabelProp="label"
          >
            <Option key="select-all" value="select-all" label="Select All">
              <Checkbox checked={selectAllVehicles}>Select All ({vehicles.length})</Checkbox>
            </Option>
            {vehicles.map((v) => (
              <Option key={v.id} value={v.id} label={v.name || v.registration_no}>
                {v.name || v.registration_no}
              </Option>
            ))}
          </Select>
        </div>
      </Modal>

      {/* AntD Table */}
      <ConfigProvider
        theme={{
          components: {
            Table: {
              headerBg: '#fafafa',
              headerColor: '#000',
              borderColor: '#f0f0f0',
              cellPaddingBlock: 4,
              cellPaddingInline: 10,
              rowHoverBg: '#e6f7ff',
              headerSplitColor: 'transparent',
              fontSize: 12,
            },
          },
          token: {
            colorPrimary: '#1677ff',
            borderRadius: 3
          },
        }}
      >
        <Table
          dataSource={rows}
          columns={columns}
          pagination={false}
          bordered
          scroll={{ y: 600 }}
          size="small"
        />
      </ConfigProvider>
    </div>
  )
}
