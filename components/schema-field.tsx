"use client"

import type { FieldDefinition } from "@/lib/types/schema"
import { useState, useEffect, useRef } from "react"
import { navMain } from "@/components/app-sidebar"
import { useParams } from "next/navigation"
import { SearchFieldInput } from "@/components/search-field-input"
import dayjs from "dayjs";
import {
  Form,
  Input,
  InputNumber,
  Checkbox,
  Select,
  Spin,
  Typography,
  DatePicker,
  TimePicker,
} from "antd"
const { Text } = Typography

interface SchemaFieldProps {
  field: FieldDefinition
  value: any
  onChange: (value: any) => void
  error?: string
  disabled?: boolean
  selectedRecord?: any
  windowId: string
}

interface SelectOption {
  value: string | number
  label: string
}

// Fetch options for lookup (replace with actual API call)
const fetchSelectOptions = async (fkTable: string, windowId: string): Promise<SelectOption[]> => {
  try {
    const response = await fetch(
      `/api/windows/${windowId}/lookups/${fkTable}/search?q=&page=1&pageSize=100`
    );

    const data = await response.json();

    if (!data.success) throw new Error(data.error || "Failed to fetch options");

    return data.data.map((item: any) => ({
      value: item.id,
      label: item.name,
    }));
  } catch (error) {
    console.error(`Failed to fetch options for ${fkTable}:`, error);
    return [];
  }
};

export function SchemaField({
  field,
  value,
  onChange,
  error,
  disabled,
  selectedRecord,
  windowId
}: SchemaFieldProps) {
  const isDisabled = disabled || field.readonly
  const [apiOptions, setApiOptions] = useState<SelectOption[]>([])
  const [lazyOptions, setLazyOptions] = useState<SelectOption[]>([])
  const [isLazyLoading, setIsLazyLoading] = useState(false)
  const params = useParams()
  console.log('params===>', windowId);
  // const windowId = params.windowId as string

  // Compute initial lookup value from selectedRecord
  let selectValue = value
  if (field.type === "lookup" && field.fkTable && selectedRecord?.[field.fkTable]) {
    const relatedObj = selectedRecord[field.fkTable]
    selectValue = {
      label: relatedObj.name || "Unknown",
      value: relatedObj.id || "",
    }
  }

  const allOptions = [
    ...(selectValue && ![...apiOptions, ...lazyOptions].find((o) => o.value === selectValue.value)
      ? [selectValue]
      : []),
    ...apiOptions,
    ...lazyOptions,
  ]

  const renderField = () => {
    switch (field.type) {
      case "text":
      case "email":
        return (
          <Input
            type={field.type}
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            disabled={isDisabled}
          />
        )

      case "number":
      case "currency":
        return (
          <InputNumber
            value={value || ""}
            onChange={(val) => onChange(val)}
            placeholder={field.placeholder}
            disabled={isDisabled}
            style={{ width: "100%" }}
            min={field.validation?.min}
            max={field.validation?.max}
            step={field.type === "currency" ? 0.01 : 1}
          />
        )

      case "date":
        return (
          <DatePicker
            value={value ? dayjs(value) : null}
            onChange={(date) => onChange(date ? date.format("YYYY-MM-DD") : "")}
            disabled={isDisabled}
            style={{ width: "100%" }}
            status={error ? "error" : ""}
          />
        );

      case "datetime":
        return (
          <DatePicker
            showTime
            value={value ? dayjs(value) : null}
            onChange={(date) => onChange(date ? date.format("YYYY-MM-DD HH:mm:ss") : "")}
            disabled={isDisabled}
            style={{ width: "100%" }}
            status={error ? "error" : ""}
          />
        );

      case "textarea":
        return (
          <Input.TextArea
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            disabled={isDisabled}
            rows={3}
          />
        )

      case "checkbox":
        return (
          <Checkbox checked={value || false} onChange={(e) => onChange(e.target.checked)} disabled={isDisabled}>
            {field.label}
          </Checkbox>
        )

      case "checkbox-group":
        const screens = navMain.filter((group) => group.title !== "Dashboard")
        return (
          <div>
            {screens.map((group) => {
              // Filter values that belong to this group
              const groupValues = Array.isArray(value) ?
                value.filter(val =>
                  group.items.some(item => item.title === val)
                ) : [];

              const handleGroupChange = (checkedValues: any) => {
                const otherValues = Array.isArray(value) ?
                  value.filter(val =>
                    !group.items.some(item => item.title === val)
                  ) : [];

                const newValues = [...otherValues, ...checkedValues];
                onChange(newValues);
              };

              return (
                <div key={group.title} style={{ marginBottom: 8 }}>
                  <Text strong>{group.title}</Text>
                  <Checkbox.Group
                    value={groupValues}
                    onChange={handleGroupChange}
                    disabled={isDisabled}
                    style={{ display: "flex", flexDirection: "column", marginTop: 4 }}
                  >
                    {group.items.map((item) => (
                      <Checkbox key={item.title} value={item.title}>
                        {item.title}
                      </Checkbox>
                    ))}
                  </Checkbox.Group>
                </div>
              );
            })}
            <Text type="secondary" style={{ fontSize: 12 }}>
              Dashboard is always accessible to all roles.
            </Text>
          </div>
        );

      case "select": {
        // Static select with predefined options on the field
        const selectOptions = (field.options ?? []).map((opt) => ({
          value: String(opt.value),
          label: opt.label,
        }))

        return (
          <Select
            value={value ? String(value) : undefined}
            onChange={(val) => onChange(val)}
            placeholder={field.placeholder || "Select"}
            options={selectOptions}
            style={{ width: "100%" }}
            disabled={isDisabled}
            getPopupContainer={(triggerNode) => triggerNode?.parentElement || document.body}
          />
        )
      }


      case "lookup": {
        const initialOption =
          field.fkTable && selectedRecord?.[field.fkTable] && value
            ? {
              value: String(value),
              label:
                selectedRecord[field.fkTable].name ||
                selectedRecord[field.fkTable].title ||
                String(value),
            }
            : null;

        const mergedOptions =
          initialOption &&
            !apiOptions.find(
              (opt) => String(opt.value) === String(initialOption.value)
            )
            ? [initialOption, ...apiOptions]
            : apiOptions;

        const [isDropdownOpen, setIsDropdownOpen] = useState(false);
        const selectRef = useRef<any>(null);

        useEffect(() => {
          if (!isDropdownOpen || !selectRef.current) return;

          const timer = setTimeout(() => {
            try {
              // Prefer the exposed focus() method if available
              if (typeof selectRef.current.focus === "function") {
                selectRef.current.focus();
                return;
              }

              // Fallback to the internal input element
              const input = selectRef.current?.inputElement;
              input?.focus?.({ preventScroll: true });
            } catch (err) {
              // swallow
            }
          }, 50);

          return () => clearTimeout(timer);
        }, [isDropdownOpen, isLazyLoading, apiOptions.length]);

        return (
          <Select
            ref={selectRef}
            value={value ? String(value) : undefined}
            onChange={(val) => onChange(val)}
            disabled={isDisabled || isLazyLoading}
            showSearch
            placeholder={field.placeholder || "Select..."}
            loading={isLazyLoading}
            optionFilterProp="label"
            filterOption={(input, option) =>
              (option?.label ?? "")
                .toLowerCase()
                .includes(input.toLowerCase())
            }
            open={isDropdownOpen}
            onFocus={() => {
              // Open dropdown and fetch options when the field gains focus
              setIsDropdownOpen(true);
              if (field.fkTable && apiOptions.length === 0 && !isLazyLoading) {
                setIsLazyLoading(true);
                fetchSelectOptions(field.fkTable, windowId)
                  .then((options) => {
                    setApiOptions(options);
                  })
                  .finally(() => setIsLazyLoading(false));
              }
            }}
            onDropdownVisibleChange={(open) => {
              setIsDropdownOpen(open);
              // Keep existing behavior as a fallback if dropdown is opened by other means
              if (open && field.fkTable && apiOptions.length === 0 && !isLazyLoading) {
                setIsLazyLoading(true);
                fetchSelectOptions(field.fkTable, windowId)
                  .then((options) => {
                    setApiOptions(options);
                  })
                  .finally(() => setIsLazyLoading(false));
              }
            }}
            options={mergedOptions.map((opt) => ({
              value: String(opt.value),
              label: opt.label,
            }))}
            style={{ width: "100%" }}
            getPopupContainer={(triggerNode) => triggerNode?.parentElement || document.body}
          />
        );
      }



      case "search":
        if (!field.searchConfig) return null
        return (
          <SearchFieldInput
            windowId={field.searchConfig.windowId}
            value={value || ""}
            onChange={onChange}
            placeholder={field.placeholder}
            disabled={isDisabled}
            error={error}
          />
        )

      default:
        return (
          <Input
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            disabled={isDisabled}
          />
        )
    }
  }

  return (
    <Form layout="vertical">
      <Form.Item
        label={
          <>
            {field.label}
            {field.required && <Text type="danger"> *</Text>}
          </>
        }
        validateStatus={error ? "error" : ""}
        help={error || ""}
        labelCol={{ span: 24 }}
        wrapperCol={{ span: 24 }}
        style={{ marginBottom: 4}}
      >
        {renderField()}
      </Form.Item>
    </Form>
  )
}
