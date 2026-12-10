import type { HTMLAttributes, ReactNode } from "react";

/**
 * 表格基元：
 * - TableFrame：统一的横向滚动容器（细边框 + 圆角 + surface 背景），
 *   取代历史上 6 种并存的 *-table-wrap / table-scroll 包装类。
 * - DataTable：声明式表格，直接复用全站 .result-table 样式与响应式行为。
 */

export type TableFrameProps = HTMLAttributes<HTMLDivElement>;

export function TableFrame({ className, ...rest }: TableFrameProps) {
  return <div className={["ui-table", className].filter(Boolean).join(" ")} {...rest} />;
}

export type DataColumn<T> = {
  key: string;
  header: ReactNode;
  /** 缺省时取 row[key] 并转字符串。 */
  render?: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
  width?: string;
};

export type DataTableProps<T> = {
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  className?: string;
  emptyText?: string;
};

export function DataTable<T>({ columns, rows, rowKey, className, emptyText = "暂无数据" }: DataTableProps<T>) {
  const tableClass = ["result-table", className].filter(Boolean).join(" ");

  return (
    <TableFrame>
      <table className={tableClass}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} style={{ textAlign: column.align, width: column.width }}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>{emptyText}</td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={rowKey(row, index)}>
                {columns.map((column) => (
                  <td key={column.key} style={{ textAlign: column.align }}>
                    {column.render ? column.render(row) : String((row as Record<string, unknown>)[column.key] ?? "")}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </TableFrame>
  );
}
