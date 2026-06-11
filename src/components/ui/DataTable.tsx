import { motion, AnimatePresence } from 'framer-motion';
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DataTableColumn<T = any> {
  key: string;
  title: React.ReactNode;
  render?: (value: any, row: T, index: number) => React.ReactNode;
  width?: string | number;
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<T = any> {
  columns: DataTableColumn<T>[];
  data: T[];
  onRowClick?: (row: T, index: number) => void;
  emptyText?: string;
  rowKey?: string | ((row: T, index: number) => string);
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  zebra?: boolean;
  hoverable?: boolean;
  responsive?: boolean;
}

function getRowKey<T>(
  row: T,
  index: number,
  rowKey?: string | ((row: T, index: number) => string)
): string {
  if (typeof rowKey === 'function') return rowKey(row, index);
  if (typeof rowKey === 'string' && row && typeof row === 'object') {
    return String((row as Record<string, any>)[rowKey] ?? index);
  }
  return String(index);
}

export default function DataTable<T = any>({
  columns,
  data,
  onRowClick,
  emptyText = '暂无数据',
  rowKey,
  className,
  headerClassName,
  bodyClassName,
  zebra = true,
  hoverable = true,
  responsive = true,
}: DataTableProps<T>) {
  const isEmpty = !data || data.length === 0;

  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-800/40 backdrop-blur-xl',
        responsive && 'overflow-x-auto',
        className
      )}
    >
      <table className="w-full">
        <thead>
          <tr className={cn('bg-slate-800/60', headerClassName)}>
            {columns.map((column) => (
              <th
                key={column.key}
                style={{ width: column.width }}
                className={cn(
                  'px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700/50',
                  column.headerClassName
                )}
              >
                {column.title}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className={cn(bodyClassName)}>
          <AnimatePresence mode="wait">
            {isEmpty ? (
              <motion.tr
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <td colSpan={columns.length}>
                  <div className="flex flex-col items-center justify-center gap-3 py-16 px-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800/60">
                      <Inbox className="h-8 w-8 text-slate-500" />
                    </div>
                    <p className="text-sm text-slate-400">{emptyText}</p>
                  </div>
                </td>
              </motion.tr>
            ) : (
              data.map((row, rowIndex) => (
                <motion.tr
                  key={getRowKey(row, rowIndex, rowKey)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: rowIndex * 0.03 }}
                  onClick={() => onRowClick?.(row, rowIndex)}
                  className={cn(
                    'transition-colors duration-150 border-b border-slate-800/50 last:border-b-0',
                    zebra && rowIndex % 2 === 1 && 'bg-slate-800/20',
                    hoverable && 'hover:bg-slate-700/30',
                    onRowClick && 'cursor-pointer'
                  )}
                >
                  {columns.map((column, colIndex) => {
                    const value =
                      row && typeof row === 'object'
                        ? (row as Record<string, any>)[column.key]
                        : undefined;
                    return (
                      <td
                        key={`${getRowKey(row, rowIndex, rowKey)}-${column.key}`}
                        style={{ width: column.width }}
                        className={cn(
                          'px-4 py-3 text-sm text-slate-200',
                          column.className
                        )}
                      >
                        {column.render
                          ? column.render(value, row, rowIndex)
                          : value ?? '-'}
                      </td>
                    );
                  })}
                </motion.tr>
              ))
            )}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}
