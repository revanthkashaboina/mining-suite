// import React, { useState, useEffect, useRef } from 'react';
// import { Table, Button, Input, Space, Tag } from 'antd';
// import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
// import type { ColumnType } from 'antd/es/table';
// import { ConfigProvider } from 'antd';

// // Type definitions
// interface FieldDefinition {
//   name: string;
//   label: string;
//   type: string;
//   gridConfig?: {
//     hidden?: boolean;
//     sortable?: boolean;
//     filterable?: boolean;
//   };
// }

// interface SortCondition {
//   field: string;
//   direction: 'asc' | 'desc';
// }

// type WorkflowStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'completed';

// interface DataTableProps {
//   fields: FieldDefinition[];
//   data: any[];
//   onEdit: (record: any) => void;
//   onDelete: (record: any) => void;
//   primaryKey: string;
//   onFilterChange?: (field: string, value: string) => void;
//   onSortChange?: (sorts: SortCondition[]) => void;
//   filters?: Record<string, string>;
//   sorts?: SortCondition[];
//   selectable?: boolean;
//   selectedIds?: Set<string | number>;
//   onSelectionChange?: (ids: Set<string | number>) => void;
// }

// // Status Badge Component
// const StatusBadge: React.FC<{ status: WorkflowStatus }> = ({ status }) => {
//   const colorMap: Record<WorkflowStatus, string> = {
//     draft: 'default',
//     pending: 'processing',
//     approved: 'success',
//     rejected: 'error',
//     completed: 'success',
//   };

//   return <Tag color={colorMap[status]}>{status.toUpperCase()}</Tag>;
// };

// export function DataTable({
//   fields,
//   data,
//   onEdit,
//   onDelete,
//   primaryKey,
//   onFilterChange,
//   onSortChange,
//   filters = {},
//   sorts = [],
//   selectable = false,
//   selectedIds = new Set(),
//   onSelectionChange,
// }: DataTableProps) {
//   const visibleFields = fields.filter((f) => !f.gridConfig?.hidden);

//   // Calculate active filters count
//   const activeFiltersCount = Object.values(filters).filter(v => v !== '').length;

//   const clearAllFilters = () => {
//     if (onFilterChange) {
//       Object.keys(filters).forEach(key => {
//         onFilterChange(key, '');
//       });
//     }
//   };

//   const formatValue = (value: any, field: FieldDefinition, record: any) => {
//     if (value === null || value === undefined) return '-';

//     if (field.name === 'permissions' && Array.isArray(value)) {
//       return value.join(', ');
//     }

//     if (field.name.toLowerCase().endsWith('_id')) {
//       const relationName = field.name.slice(0, -3);
//       const relatedData = record[relationName];
//       return relatedData?.name ?? value ?? '-';
//     }

//     if (field.name === 'status' && field.type === 'select') {
//       return <StatusBadge status={value as WorkflowStatus} />;
//     }

//     switch (field.type) {
//       case 'checkbox':
//         return value ? 'Yes' : 'No';
//       case 'currency':
//         return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
//       case 'date':
//         return new Date(value).toLocaleDateString();
//       case 'datetime':
//         return new Date(value).toLocaleString();
//       default:
//         return String(value);
//     }
//   };

//   const handleTableChange = (pagination: any, tableFilters: any, sorter: any) => {
//     // Handle sorting
//     if (sorter.field && sorter.order && onSortChange) {
//       const direction = sorter.order === 'ascend' ? 'asc' : 'desc';
//       onSortChange([{ field: sorter.field, direction }]);
//     } else if (!sorter.order && onSortChange) {
//       // Clear sort when user clicks again
//       onSortChange([]);
//     }

//     // Handle filters - convert Ant Design filters back to our format
//     if (onFilterChange && tableFilters) {
//       Object.keys(tableFilters).forEach((fieldName) => {
//         const filterValue = tableFilters[fieldName];
//         if (filterValue && filterValue.length > 0) {
//           onFilterChange(fieldName, filterValue[0]);
//         } else {
//           onFilterChange(fieldName, '');
//         }
//       });
//     }
//   };

//   const getTextFilterDropdown = (field: FieldDefinition) =>
//     ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
//       const timerRef = useRef<NodeJS.Timeout | null>(null);

//       const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         const value = e.target.value;
//         setSelectedKeys(value ? [value] : []);

//         // Clear previous timer
//         if (timerRef.current) {
//           clearTimeout(timerRef.current);
//         }

//         // Debounce: wait 1 second before filtering
//         timerRef.current = setTimeout(() => {
//           if (onFilterChange) {
//             onFilterChange(field.name, value);
//           }
//           confirm({ closeDropdown: true });
//         }, 1000);
//       };

//       return (
//         <div style={{ padding: 8 }}>
//           <Input
//             placeholder={`Search ${field.label}...`}
//             value={selectedKeys[0] || ''}
//             onChange={handleChange}
//             onPressEnter={() => {
//               if (timerRef.current) clearTimeout(timerRef.current);
//               if (onFilterChange) {
//                 onFilterChange(field.name, selectedKeys[0] || '');
//               }
//               confirm({ closeDropdown: true });
//             }}
//             style={{ marginBottom: 8, display: 'block' }}
//           />
//           <Space>
//             <Button
//               type="primary"
//               onClick={() => {
//                 if (timerRef.current) clearTimeout(timerRef.current);
//                 if (onFilterChange) {
//                   onFilterChange(field.name, selectedKeys[0] || '');
//                 }
//                 confirm({ closeDropdown: true });
//               }}
//               size="small"
//               style={{ width: 90 }}
//             >
//               OK
//             </Button>
//             <Button
//               onClick={() => {
//                 if (timerRef.current) clearTimeout(timerRef.current);
//                 if (clearFilters) {
//                   clearFilters();
//                 }
//                 if (onFilterChange) {
//                   onFilterChange(field.name, '');
//                 }
//               }}
//               size="small"
//               style={{ width: 90 }}
//             >
//               Reset
//             </Button>
//           </Space>
//         </div>
//       );
//     };

//   const handleSelectAll = (selected: boolean, selectedRows: any[]) => {
//     if (!onSelectionChange) return;
//     if (selected) {
//       const allIds = new Set(data.map((record) => record[primaryKey]));
//       onSelectionChange(allIds);
//     } else {
//       onSelectionChange(new Set());
//     }
//   };

//   const handleSelectRow = (record: any, selected: boolean) => {
//     if (!onSelectionChange) return;
//     const newSelection = new Set(selectedIds);
//     if (selected) {
//       newSelection.add(record[primaryKey]);
//     } else {
//       newSelection.delete(record[primaryKey]);
//     }
//     onSelectionChange(newSelection);
//   };

//   // Build columns with Ant Design native filtering and sorting
//   const columns: ColumnType<any>[] = visibleFields.map((field) => {
//     const currentSort = sorts.find((s) => s.field === field.name);
//     const hasFilter = filters[field.name] && filters[field.name] !== '';
//     const hasSortable = field.gridConfig?.sortable !== false && onSortChange;
//     const hasFilterable = field.gridConfig?.filterable !== false && onFilterChange;

//     const column: ColumnType<any> = {
//       title: field.label,
//       dataIndex: field.name,
//       key: field.name,
//       render: (value: any, record: any) => formatValue(value, field, record),
//     };

//     // Add sorting
//     if (hasSortable) {
//       column.sorter = true; // Enable sorting
//       column.sortOrder = currentSort
//         ? (currentSort.direction === 'asc' ? 'ascend' : 'descend')
//         : undefined;
//     }

//     // Add filtering
//     if (hasFilterable) {
//       column.filterDropdown = getTextFilterDropdown(field);
//       column.filterIcon = (filtered: boolean) => (
//         <SearchOutlined style={{ color: filtered ? '#1677ff' : undefined }} />
//       );
//       column.filteredValue = hasFilter ? [filters[field.name]] : null;
//     }

//     return column;
//   });

//   // Add actions column
//   columns.push({
//     title: 'Actions',
//     key: 'actions',
//     width: 100,
//     render: (_: any, record: any) => (
//       <Space size="small">
//         <Button
//           type="text"
//           size="small"
//           icon={<EditOutlined />}
//           onClick={() => onEdit(record)}
//         />
//         {/* <Button
//           type="text"
//           size="small"
//           danger
//           icon={<DeleteOutlined />}
//           onClick={() => onDelete(record)}
//         /> */}
//       </Space>
//     ),
//   });

//   const rowSelection = selectable
//     ? {
//       selectedRowKeys: Array.from(selectedIds),
//       onSelect: handleSelectRow,
//       onSelectAll: handleSelectAll,
//     }
//     : undefined;

//   return (
//     <div>
//       {/* Active Filters Display */}
//       {activeFiltersCount > 0 && (
//         <div style={{
//           marginBottom: 16,
//           padding: '12px 16px',
//           backgroundColor: '#e6f7ff',
//           border: '1px solid #91d5ff',
//           borderRadius: 4,
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'space-between',
//           flexWrap: 'wrap',
//           gap: 8
//         }}>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
//             <span style={{ fontWeight: 500, color: '#1890ff' }}>
//               Active Filters ({activeFiltersCount}):
//             </span>
//             {Object.entries(filters).map(([key, value]) => {
//               if (!value) return null;
//               const field = visibleFields.find(f => f.name === key);
//               return (
//                 <Tag
//                   key={key}
//                   closable
//                   onClose={() => onFilterChange && onFilterChange(key, '')}
//                   color="blue"
//                   style={{ margin: 0 }}
//                 >
//                   {field?.label || key}: {value}
//                 </Tag>
//               );
//             })}
//           </div>
//           <Button
//             size="small"
//             onClick={clearAllFilters}
//             type="link"
//             style={{ color: '#1890ff' }}
//           >
//             Clear All Filters
//           </Button>
//         </div>
//       )}

//       <style>
//         {`
//           .custom-table .ant-table-tbody > tr > td {
//             border-right: none !important;
//           }
//           .custom-table .ant-table-thead > tr > th {
//             border-right: none !important;
//           }
          
//           /* Hide sorter and filter icons by default */
//           .custom-table .ant-table-thead > tr > th .ant-table-filter-trigger,
//           .custom-table .ant-table-thead > tr > th .ant-table-column-sorter {
//             opacity: 0;
//             transition: opacity 0.2s ease;
//           }

//           /* Show icons on hover */
//           .custom-table .ant-table-thead > tr > th:hover .ant-table-filter-trigger,
//           .custom-table .ant-table-thead > tr > th:hover .ant-table-column-sorter {
//             opacity: 1;
//           }

//           /* Keep icons visible when column is active (filtered or sorted) */
//           .custom-table .ant-table-thead > tr > th.ant-table-column-has-sorters.ant-table-column-sort .ant-table-column-sorter,
//           .custom-table .ant-table-thead > tr > th.ant-table-column-has-filters[data-filtered="true"] .ant-table-filter-trigger {
//             opacity: 1 !important;
//           }
//         `}
//       </style>
//       <ConfigProvider
//         theme={{
//           components: {
//             Table: {
//               headerBg: '#fafafa', 
//               headerColor: '#000',
//               borderColor: '#f0f0f0',
//               cellPaddingBlock: 4, 
//               cellPaddingInline: 10, 
//               rowHoverBg: '#e6f7ff',
//               headerSplitColor: 'transparent',
//               fontSize: 12,
//             },
//           },
//           token: {
//             colorPrimary: '#1677ff',
//             borderRadius:3
//           },
//         }}
//       >
//         <Table
//           size='small'
//           className="custom-table"
//           columns={columns}
//           dataSource={data}
//           rowKey={primaryKey}
//           rowSelection={rowSelection}
//           pagination={false}
//           bordered
//           locale={{ emptyText: 'No records found' }}
//           scroll={{ x: 'max-content', y: 450}} // Adjust height as needed, enable horizontal scroll if needed
//           sticky
//           onChange={handleTableChange}
//           onRow={(record) => ({
//             style: { cursor: 'pointer' },
//           })}
//         />
//       </ConfigProvider>
//     </div>
//   );
// }





// import React, { useState, useEffect, useRef } from 'react';
// import { Table, Button, Input, Space, Tag } from 'antd';
// import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
// import type { ColumnType, ColumnsType } from 'antd/es/table'; // Import ColumnsType
// import { ConfigProvider } from 'antd';

// // Type definitions
// interface FieldDefinition {
//   name: string;
//   label: string;
//   type: string;
//   gridConfig?: {
//     hidden?: boolean;
//     sortable?: boolean;
//     filterable?: boolean;
//   };
//   group?: string;
// }

// interface SortCondition {
//   field: string;
//   direction: 'asc' | 'desc';
// }

// type WorkflowStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'completed';

// interface DataTableProps {
//   fields: FieldDefinition[];
//   data: any[];
//   onEdit: (record: any) => void;
//   onDelete: (record: any) => void;
//   primaryKey: string;
//   onFilterChange?: (field: string, value: string) => void;
//   onSortChange?: (sorts: SortCondition[]) => void;
//   filters?: Record<string, string>;
//   sorts?: SortCondition[];
//   selectable?: boolean;
//   selectedIds?: Set<string | number>;
//   onSelectionChange?: (ids: Set<string | number>) => void;
// }

// // Status Badge Component
// const StatusBadge: React.FC<{ status: WorkflowStatus }> = ({ status }) => {
//   const colorMap: Record<WorkflowStatus, string> = {
//     draft: 'default',
//     pending: 'processing',
//     approved: 'success',
//     rejected: 'error',
//     completed: 'success',
//   };

//   return <Tag color={colorMap[status]}>{status.toUpperCase()}</Tag>;
// };

// export function DataTable({
//   fields,
//   data,
//   onEdit,
//   onDelete,
//   primaryKey,
//   onFilterChange,
//   onSortChange,
//   filters = {},
//   sorts = [],
//   selectable = false,
//   selectedIds = new Set(),
//   onSelectionChange,
// }: DataTableProps) {
//   const visibleFields = fields.filter((f) => !f.gridConfig?.hidden);

//   // Calculate active filters count
//   const activeFiltersCount = Object.values(filters).filter(v => v !== '').length;

//   const clearAllFilters = () => {
//     if (onFilterChange) {
//       Object.keys(filters).forEach(key => {
//         onFilterChange(key, '');
//       });
//     }
//   };

//   const formatValue = (value: any, field: FieldDefinition, record: any) => {
//     if (value === null || value === undefined) return '-';

//     if (field.name === 'permissions' && Array.isArray(value)) {
//       return value.join(', ');
//     }

//     if (field.name.toLowerCase().endsWith('_id')) {
//       const relationName = field.name.slice(0, -3);
//       const relatedData = record[relationName];
//       return relatedData?.name ?? value ?? '-';
//     }

//     if (field.name === 'status' && field.type === 'select') {
//       return <StatusBadge status={value as WorkflowStatus} />;
//     }

//     switch (field.type) {
//       case 'checkbox':
//         return value ? 'Yes' : 'No';
//       case 'currency':
//         return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
//       case 'date':
//         return new Date(value).toLocaleDateString();
//       case 'datetime':
//         return new Date(value).toLocaleString();
//       default:
//         return String(value);
//     }
//   };

//   const handleTableChange = (pagination: any, tableFilters: any, sorter: any) => {
//     // Handle sorting
//     if (sorter.field && sorter.order && onSortChange) {
//       const direction = sorter.order === 'ascend' ? 'asc' : 'desc';
//       onSortChange([{ field: sorter.field, direction }]);
//     } else if (!sorter.order && onSortChange) {
//       // Clear sort when user clicks again
//       onSortChange([]);
//     }

//     // Handle filters - convert Ant Design filters back to our format
//     if (onFilterChange && tableFilters) {
//       Object.keys(tableFilters).forEach((fieldName) => {
//         const filterValue = tableFilters[fieldName];
//         if (filterValue && filterValue.length > 0) {
//           onFilterChange(fieldName, filterValue[0]);
//         } else {
//           onFilterChange(fieldName, '');
//         }
//       });
//     }
//   };

//   const getTextFilterDropdown = (field: FieldDefinition) =>
//     ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
//       const timerRef = useRef<NodeJS.Timeout | null>(null);

//       const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         const value = e.target.value;
//         setSelectedKeys(value ? [value] : []);

//         // Clear previous timer
//         if (timerRef.current) {
//           clearTimeout(timerRef.current);
//         }

//         // Debounce: wait 1 second before filtering
//         timerRef.current = setTimeout(() => {
//           if (onFilterChange) {
//             onFilterChange(field.name, value);
//           }
//           confirm({ closeDropdown: true });
//         }, 1000);
//       };

//       return (
//         <div style={{ padding: 8 }}>
//           <Input
//             placeholder={`Search ${field.label}...`}
//             value={selectedKeys[0] || ''}
//             onChange={handleChange}
//             onPressEnter={() => {
//               if (timerRef.current) clearTimeout(timerRef.current);
//               if (onFilterChange) {
//                 onFilterChange(field.name, selectedKeys[0] || '');
//               }
//               confirm({ closeDropdown: true });
//             }}
//             style={{ marginBottom: 8, display: 'block' }}
//           />
//           <Space>
//             <Button
//               type="primary"
//               onClick={() => {
//                 if (timerRef.current) clearTimeout(timerRef.current);
//                 if (onFilterChange) {
//                   onFilterChange(field.name, selectedKeys[0] || '');
//                 }
//                 confirm({ closeDropdown: true });
//               }}
//               size="small"
//               style={{ width: 90 }}
//             >
//               OK
//             </Button>
//             <Button
//               onClick={() => {
//                 if (timerRef.current) clearTimeout(timerRef.current);
//                 if (clearFilters) {
//                   clearFilters();
//                 }
//                 if (onFilterChange) {
//                   onFilterChange(field.name, '');
//                 }
//               }}
//               size="small"
//               style={{ width: 90 }}
//             >
//               Reset
//             </Button>
//           </Space>
//         </div>
//       );
//     };

//   const handleSelectAll = (selected: boolean, selectedRows: any[]) => {
//     if (!onSelectionChange) return;
//     if (selected) {
//       const allIds = new Set(data.map((record) => record[primaryKey]));
//       onSelectionChange(allIds);
//     } else {
//       onSelectionChange(new Set());
//     }
//   };

//   const handleSelectRow = (record: any, selected: boolean) => {
//     if (!onSelectionChange) return;
//     const newSelection = new Set(selectedIds);
//     if (selected) {
//       newSelection.add(record[primaryKey]);
//     } else {
//       newSelection.delete(record[primaryKey]);
//     }
//     onSelectionChange(newSelection);
//   };

//   // Build grouped columns
//   const columns: ColumnsType<any> = (() => {
//     const groupedFields: Record<string, FieldDefinition[]> = visibleFields.reduce((acc, field) => {
//       const group = field.group || 'Ungrouped';
//       acc[group] = acc[group] || [];
//       acc[group].push(field);
//       return acc;
//     }, {} as Record<string, FieldDefinition[]>);

//     const columnGroups: ColumnsType<any> = [];

//     Object.entries(groupedFields).forEach(([groupName, groupFields]) => {
//       if (groupName === 'Ungrouped') {
//         groupFields.forEach((field) => {
//           const currentSort = sorts.find((s) => s.field === field.name);
//           const hasFilter = filters[field.name] && filters[field.name] !== '';
//           const hasSortable = field.gridConfig?.sortable !== false && onSortChange;
//           const hasFilterable = field.gridConfig?.filterable !== false && onFilterChange;

//           const column: ColumnType<any> = {
//             title: field.label,
//             dataIndex: field.name,
//             key: field.name,
//             render: (value: any, record: any) => formatValue(value, field, record),
//           };

//           if (hasSortable) {
//             column.sorter = true;
//             column.sortOrder = currentSort
//               ? (currentSort.direction === 'asc' ? 'ascend' : 'descend')
//               : undefined;
//           }

//           if (hasFilterable) {
//             column.filterDropdown = getTextFilterDropdown(field);
//             column.filterIcon = (filtered: boolean) => (
//               <SearchOutlined style={{ color: filtered ? '#1677ff' : undefined }} />
//             );
//             column.filteredValue = hasFilter ? [filters[field.name]] : null;
//           }

//           columnGroups.push(column);
//         });
//       } else {
//         const groupColumn: ColumnType<any> & { children?: ColumnType<any>[] } = {
//           title: groupName,
//           key: groupName,
//           children: groupFields.map((field) => {
//             const currentSort = sorts.find((s) => s.field === field.name);
//             const hasFilter = filters[field.name] && filters[field.name] !== '';
//             const hasSortable = field.gridConfig?.sortable !== false && onSortChange;
//             const hasFilterable = field.gridConfig?.filterable !== false && onFilterChange;

//             const column: ColumnType<any> = {
//               title: field.label,
//               dataIndex: field.name,
//               key: field.name,
//               render: (value: any, record: any) => formatValue(value, field, record),
//             };

//             if (hasSortable) {
//               column.sorter = true;
//               column.sortOrder = currentSort
//                 ? (currentSort.direction === 'asc' ? 'ascend' : 'descend')
//                 : undefined;
//             }

//             if (hasFilterable) {
//               column.filterDropdown = getTextFilterDropdown(field);
//               column.filterIcon = (filtered: boolean) => (
//                 <SearchOutlined style={{ color: filtered ? '#1677ff' : undefined }} />
//               );
//               column.filteredValue = hasFilter ? [filters[field.name]] : null;
//             }

//             return column;
//           }),
//         };
//         columnGroups.push(groupColumn);
//       }
//     });

//     columnGroups.push({
//       title: 'Actions',
//       key: 'actions',
//       width: 100,
//       render: (_: any, record: any) => (
//         <Space size="small">
//           <Button
//             type="text"
//             size="small"
//             icon={<EditOutlined />}
//             onClick={() => onEdit(record)}
//           />
//           {/* <Button
//             type="text"
//             size="small"
//             danger
//             icon={<DeleteOutlined />}
//             onClick={() => onDelete(record)}
//           /> */}
//         </Space>
//       ),
//     });

//     return columnGroups;
//   })();

//   const rowSelection = selectable
//     ? {
//         selectedRowKeys: Array.from(selectedIds),
//         onSelect: handleSelectRow,
//         onSelectAll: handleSelectAll,
//       }
//     : undefined;

//   return (
//     <div>
//       {/* Active Filters Display */}
//       {activeFiltersCount > 0 && (
//         <div style={{
//           marginBottom: 16,
//           padding: '12px 16px',
//           backgroundColor: '#e6f7ff',
//           border: '1px solid #91d5ff',
//           borderRadius: 4,
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'space-between',
//           flexWrap: 'wrap',
//           gap: 8
//         }}>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
//             <span style={{ fontWeight: 500, color: '#1890ff' }}>
//               Active Filters ({activeFiltersCount}):
//             </span>
//             {Object.entries(filters).map(([key, value]) => {
//               if (!value) return null;
//               const field = visibleFields.find(f => f.name === key);
//               return (
//                 <Tag
//                   key={key}
//                   closable
//                   onClose={() => onFilterChange && onFilterChange(key, '')}
//                   color="blue"
//                   style={{ margin: 0 }}
//                 >
//                   {field?.label || key}: {value}
//                 </Tag>
//               );
//             })}
//           </div>
//           <Button
//             size="small"
//             onClick={clearAllFilters}
//             type="link"
//             style={{ color: '#1890ff' }}
//           >
//             Clear All Filters
//           </Button>
//         </div>
//       )}

//       <style>
//         {`
//           .custom-table .ant-table-tbody > tr > td {
//             border-right: none !important;
//           }
//           .custom-table .ant-table-thead > tr > th {
//             border-right: none !important;
//           }
          
//           /* Hide sorter and filter icons by default */
//           .custom-table .ant-table-thead > tr > th .ant-table-filter-trigger,
//           .custom-table .ant-table-thead > tr > th .ant-table-column-sorter {
//             opacity: 0;
//             transition: opacity 0.2s ease;
//           }

//           /* Show icons on hover */
//           .custom-table .ant-table-thead > tr > th:hover .ant-table-filter-trigger,
//           .custom-table .ant-table-thead > tr > th:hover .ant-table-column-sorter {
//             opacity: 1;
//           }

//           /* Keep icons visible when column is active (filtered or sorted) */
//           .custom-table .ant-table-thead > tr > th.ant-table-column-has-sorters.ant-table-column-sort .ant-table-column-sorter,
//           .custom-table .ant-table-thead > tr > th.ant-table-column-has-filters[data-filtered="true"] .ant-table-filter-trigger {
//             opacity: 1 !important;
//           }
//         `}
//       </style>
//       <ConfigProvider
//         theme={{
//           components: {
//             Table: {
//               headerBg: '#fafafa', 
//               headerColor: '#000',
//               borderColor: '#f0f0f0',
//               cellPaddingBlock: 4, 
//               cellPaddingInline: 10, 
//               rowHoverBg: '#e6f7ff',
//               headerSplitColor: 'transparent',
//               fontSize: 12,
//             },
//           },
//           token: {
//             colorPrimary: '#1677ff',
//             borderRadius: 3
//           },
//         }}
//       >
//         <Table
//           size='small'
//           className="custom-table"
//           columns={columns}
//           dataSource={data}
//           rowKey={primaryKey}
//           rowSelection={rowSelection}
//           pagination={false}
//           bordered
//           locale={{ emptyText: 'No records found' }}
//           scroll={{ x: 'max-content', y: 450}}
//           sticky
//           onChange={handleTableChange}
//           onRow={(record) => ({
//             style: { cursor: 'pointer' },
//           })}
//         />
//       </ConfigProvider>
//     </div>
//   );
// }




import React, { useState, useEffect, useRef } from 'react';
import { Table, Button, Input, Space, Tag } from 'antd';
import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnType, ColumnsType } from 'antd/es/table';
import { ConfigProvider } from 'antd';

// Type definitions
interface FieldDefinition {
  name: string;
  label: string;
  type: string;
  gridConfig?: {
    hidden?: boolean;
    sortable?: boolean;
    filterable?: boolean;
  };
  group?: string;
}

interface SortCondition {
  field: string;
  direction: 'asc' | 'desc';
}

type WorkflowStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'completed';

interface DataTableProps {
  fields: FieldDefinition[];
  data: any[];
  onEdit: (record: any) => void;
  onDelete: (record: any) => void;
  primaryKey: string;
  onFilterChange?: (field: string, value: string) => void;
  onSortChange?: (sorts: SortCondition[]) => void;
  filters?: Record<string, string>;
  sorts?: SortCondition[];
  selectable?: boolean;
  selectedIds?: Set<string | number>;
  onSelectionChange?: (ids: Set<string | number>) => void;
}

// Status Badge Component
const StatusBadge: React.FC<{ status: WorkflowStatus }> = ({ status }) => {
  const colorMap: Record<WorkflowStatus, string> = {
    draft: 'default',
    pending: 'processing',
    approved: 'success',
    rejected: 'error',
    completed: 'success',
  };

  return <Tag color={colorMap[status]}>{status.toUpperCase()}</Tag>;
};

export function DataTable({
  fields,
  data,
  onEdit,
  onDelete,
  primaryKey,
  onFilterChange,
  onSortChange,
  filters = {},
  sorts = [],
  selectable = false,
  selectedIds = new Set(),
  onSelectionChange,
}: DataTableProps) {
  const visibleFields = fields.filter((f) => !f.gridConfig?.hidden);

  // Calculate active filters count
  const activeFiltersCount = Object.values(filters).filter(v => v !== '').length;

  const clearAllFilters = () => {
    if (onFilterChange) {
      Object.keys(filters).forEach(key => {
        onFilterChange(key, '');
      });
    }
  };

  const formatValue = (value: any, field: FieldDefinition, record: any) => {
    if (value === null || value === undefined) return '-';

    if (field.name === 'permissions' && Array.isArray(value)) {
      return value.join(', ');
    }

    if (field.name.toLowerCase().endsWith('_id')) {
      const relationName = field.name.slice(0, -3);
      const relatedData = record[relationName];
      return relatedData?.name ?? value ?? '-';
    }

    if (field.name === 'status' && field.type === 'select') {
      return <StatusBadge status={value as WorkflowStatus} />;
    }

    switch (field.type) {
      case 'checkbox':
        return value ? 'Yes' : 'No';
      case 'currency':
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
      case 'date':
        return new Date(value).toLocaleDateString();
      case 'datetime':
        return new Date(value).toLocaleString();
      default:
        return String(value);
    }
  };

  const handleTableChange = (pagination: any, tableFilters: any, sorter: any) => {
    // Handle sorting
    if (sorter.field && sorter.order && onSortChange) {
      const direction = sorter.order === 'ascend' ? 'asc' : 'desc';
      onSortChange([{ field: sorter.field, direction }]);
    } else if (!sorter.order && onSortChange) {
      // Clear sort when user clicks again
      onSortChange([]);
    }

    // Handle filters - convert Ant Design filters back to our format
    if (onFilterChange && tableFilters) {
      Object.keys(tableFilters).forEach((fieldName) => {
        const filterValue = tableFilters[fieldName];
        if (filterValue && filterValue.length > 0) {
          onFilterChange(fieldName, filterValue[0]);
        } else {
          onFilterChange(fieldName, '');
        }
      });
    }
  };

  const getTextFilterDropdown = (field: FieldDefinition) =>
    ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => {
      const timerRef = useRef<NodeJS.Timeout | null>(null);

      const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSelectedKeys(value ? [value] : []);

        // Clear previous timer
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }

        // Debounce: wait 1 second before filtering
        timerRef.current = setTimeout(() => {
          if (onFilterChange) {
            onFilterChange(field.name, value);
          }
          confirm({ closeDropdown: true });
        }, 1000);
      };

      return (
        <div style={{ padding: 8 }}>
          <Input
            placeholder={`Search ${field.label}...`}
            value={selectedKeys[0] || ''}
            onChange={handleChange}
            onPressEnter={() => {
              if (timerRef.current) clearTimeout(timerRef.current);
              if (onFilterChange) {
                onFilterChange(field.name, selectedKeys[0] || '');
              }
              confirm({ closeDropdown: true });
            }}
            style={{ marginBottom: 8, display: 'block' }}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => {
                if (timerRef.current) clearTimeout(timerRef.current);
                if (onFilterChange) {
                  onFilterChange(field.name, selectedKeys[0] || '');
                }
                confirm({ closeDropdown: true });
              }}
              size="small"
              style={{ width: 90 }}
            >
              OK
            </Button>
            <Button
              onClick={() => {
                if (timerRef.current) clearTimeout(timerRef.current);
                if (clearFilters) {
                  clearFilters();
                }
                if (onFilterChange) {
                  onFilterChange(field.name, '');
                }
              }}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </Space>
        </div>
      );
    };

  const handleSelectAll = (selected: boolean, selectedRows: any[]) => {
    if (!onSelectionChange) return;
    if (selected) {
      const allIds = new Set(data.map((record) => record[primaryKey]));
      onSelectionChange(allIds);
    } else {
      onSelectionChange(new Set());
    }
  };

  const handleSelectRow = (record: any, selected: boolean) => {
    if (!onSelectionChange) return;
    const newSelection = new Set(selectedIds);
    if (selected) {
      newSelection.add(record[primaryKey]);
    } else {
      newSelection.delete(record[primaryKey]);
    }
    onSelectionChange(newSelection);
  };

  // Build grouped columns
  const columns: ColumnsType<any> = (() => {
    const groupedFields: Record<string, FieldDefinition[]> = visibleFields.reduce((acc, field) => {
      const group = field.group || 'Ungrouped';
      acc[group] = acc[group] || [];
      acc[group].push(field);
      return acc;
    }, {} as Record<string, FieldDefinition[]>);

    const columnGroups: ColumnsType<any> = [];

    Object.entries(groupedFields).forEach(([groupName, groupFields]) => {
      if (groupName === 'Ungrouped') {
        groupFields.forEach((field) => {
          const currentSort = sorts.find((s) => s.field === field.name);
          const hasFilter = filters[field.name] && filters[field.name] !== '';
          const hasSortable = field.gridConfig?.sortable !== false && onSortChange;
          const hasFilterable = field.gridConfig?.filterable !== false && onFilterChange;

          const column: ColumnType<any> = {
            title: field.label,
            dataIndex: field.name,
            key: field.name,
            render: (value: any, record: any) => formatValue(value, field, record),
          };

          if (hasSortable) {
            column.sorter = true;
            column.sortOrder = currentSort
              ? (currentSort.direction === 'asc' ? 'ascend' : 'descend')
              : undefined;
          }

          if (hasFilterable) {
            column.filterDropdown = getTextFilterDropdown(field);
            column.filterIcon = (filtered: boolean) => (
              <SearchOutlined style={{ color: filtered ? '#1677ff' : undefined }} />
            );
            column.filteredValue = hasFilter ? [filters[field.name]] : null;
          }

          columnGroups.push(column);
        });
      } else {
        const groupColumn: ColumnType<any> & { children?: ColumnType<any>[] } = {
          title: groupName,
          key: groupName,
          children: groupFields.map((field) => {
            const currentSort = sorts.find((s) => s.field === field.name);
            const hasFilter = filters[field.name] && filters[field.name] !== '';
            const hasSortable = field.gridConfig?.sortable !== false && onSortChange;
            const hasFilterable = field.gridConfig?.filterable !== false && onFilterChange;

            const column: ColumnType<any> = {
              title: field.label,
              dataIndex: field.name,
              key: field.name,
              render: (value: any, record: any) => formatValue(value, field, record),
            };

            if (hasSortable) {
              column.sorter = true;
              column.sortOrder = currentSort
                ? (currentSort.direction === 'asc' ? 'ascend' : 'descend')
                : undefined;
            }

            if (hasFilterable) {
              column.filterDropdown = getTextFilterDropdown(field);
              column.filterIcon = (filtered: boolean) => (
                <SearchOutlined style={{ color: filtered ? '#1677ff' : undefined }} />
              );
              column.filteredValue = hasFilter ? [filters[field.name]] : null;
            }

            return column;
          }),
        };
        columnGroups.push(groupColumn);
      }
    });

    columnGroups.push({
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => onEdit(record)}
          />
          {/* <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => onDelete(record)}
          /> */}
        </Space>
      ),
    });

    return columnGroups;
  })();

  const rowSelection = selectable
    ? {
        selectedRowKeys: Array.from(selectedIds),
        onSelect: handleSelectRow,
        onSelectAll: handleSelectAll,
      }
    : undefined;

  return (
    <div>
      {/* Active Filters Display */}
      {activeFiltersCount > 0 && (
        <div style={{
          marginBottom: 16,
          padding: '12px 16px',
          backgroundColor: '#e6f7ff',
          border: '1px solid #91d5ff',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 500, color: '#1890ff' }}>
              Active Filters ({activeFiltersCount}):
            </span>
            {Object.entries(filters).map(([key, value]) => {
              if (!value) return null;
              const field = visibleFields.find(f => f.name === key);
              return (
                <Tag
                  key={key}
                  closable
                  onClose={() => onFilterChange && onFilterChange(key, '')}
                  color="blue"
                  style={{ margin: 0 }}
                >
                  {field?.label || key}: {value}
                </Tag>
              );
            })}
          </div>
          <Button
            size="small"
            onClick={clearAllFilters}
            type="link"
            style={{ color: '#1890ff' }}
          >
            Clear All Filters
          </Button>
        </div>
      )}

      <style>
        {`
          /* Remove default right borders to avoid conflicts */
          .custom-table .ant-table-tbody > tr > td {
            border-right: none !important;
            position: relative;
          }
          .custom-table .ant-table-thead > tr > th {
            border-right: none !important;
          }
          /* Add vertical lines using pseudo-elements to align with sticky header */
          .custom-table .ant-table-thead > tr > th:not(:last-child)::after,
          .custom-table .ant-table-tbody > tr > td:not(:last-child)::after {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            bottom: 0;
            width: 1px;
            background-color: #f0f0f0;
          }
          /* Ensure group headers have borders between their children */
          .custom-table .ant-table-thead .ant-table-cell-group:not(:last-child)::after {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            bottom: 0;
            width: 1px;
            background-color: #f0f0f0;
          }
          /* Hide sorter and filter icons by default */
          .custom-table .ant-table-thead > tr > th .ant-table-filter-trigger,
          .custom-table .ant-table-thead > tr > th .ant-table-column-sorter {
            opacity: 0;
            transition: opacity 0.2s ease;
          }
          /* Show icons on hover */
          .custom-table .ant-table-thead > tr > th:hover .ant-table-filter-trigger,
          .custom-table .ant-table-thead > tr > th:hover .ant-table-column-sorter {
            opacity: 1;
          }
          /* Keep icons visible when column is active (filtered or sorted) */
          .custom-table .ant-table-thead > tr > th.ant-table-column-has-sorters.ant-table-column-sort .ant-table-column-sorter,
          .custom-table .ant-table-thead > tr > th.ant-table-column-has-filters[data-filtered="true"] .ant-table-filter-trigger {
            opacity: 1 !important;
          }
        `}
      </style>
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
          size='small'
          className="custom-table"
          columns={columns}
          dataSource={data}
          rowKey={primaryKey}
          rowSelection={rowSelection}
          pagination={false}
          bordered
          locale={{ emptyText: 'No records found' }}
          scroll={{ x: 'max-content', y: 450}}
          sticky
          onChange={handleTableChange}
          onRow={(record) => ({
            style: { cursor: 'pointer' },
          })}
        />
      </ConfigProvider>
    </div>
  );
}