import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export interface VirtualColumn<T> {
  id: string;
  header: ReactNode;
  /** CSS grid track size, e.g. '1.3fr', '110px', 'minmax(160px, 1.5fr)'. */
  width: string;
  align?: 'left' | 'right' | 'center';
  sortValue?: (row: T) => number | string;
  render: (row: T) => ReactNode;
}

export interface VirtualTableProps<T> {
  rows: T[];
  rowKey: (row: T) => string;
  columns: VirtualColumn<T>[];
  initialSort?: { columnId: string; dir: 'asc' | 'desc' };
  rowHeight?: number;
  maxHeight?: number;
  selectedKey?: string | null;
  onRowClick?: (row: T) => void;
  rowAccent?: (row: T) => 'critical' | 'caution' | 'none';
  emptyMessage?: string;
  ariaLabel?: string;
}

const ALIGN: Record<'left' | 'right' | 'center', string> = {
  left: 'justify-start text-left',
  right: 'justify-end text-right',
  center: 'justify-center text-center',
};

const ACCENT_CLS: Record<'critical' | 'caution' | 'none', string> = {
  critical: 'border-l-[3px] border-l-critical bg-critical-bg/25 hover:bg-critical-bg/45',
  caution: 'border-l-[3px] border-l-caution bg-caution-bg/20 hover:bg-caution-bg/40',
  none: 'border-l-[3px] border-l-transparent hover:bg-canvas',
};

/**
 * High-throughput virtualized, sortable CSS-grid table for Tier 2/3 panels.
 */
export function VirtualTable<T>({
  rows,
  rowKey,
  columns,
  initialSort,
  rowHeight = 56,
  maxHeight = 420,
  selectedKey,
  onRowClick,
  rowAccent,
  emptyMessage = 'No matching records.',
  ariaLabel,
}: VirtualTableProps<T>) {
  const [sort, setSort] = useState<{ columnId: string; dir: 'asc' | 'desc' } | null>(initialSort ?? null);
  const parentRef = useRef<HTMLDivElement>(null);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.id === sort.columnId);
    if (!col?.sortValue) return rows;
    const get = col.sortValue;
    const mul = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const va = get(a);
      const vb = get(b);
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * mul;
      return String(va).localeCompare(String(vb), undefined, { numeric: true }) * mul;
    });
  }, [rows, columns, sort]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: sorted.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 8,
  });

  const gridTemplateColumns = useMemo(() => columns.map((c) => c.width).join(' '), [columns]);

  const toggleSort = (columnId: string) => {
    setSort((prev) => {
      if (!prev || prev.columnId !== columnId) return { columnId, dir: 'desc' };
      return { columnId, dir: prev.dir === 'desc' ? 'asc' : 'desc' };
    });
  };

  return (
    <div className="overflow-x-auto" role="region" aria-label={ariaLabel}>
      <div className="min-w-[820px]">
        {/* Sticky header */}
        <div
          className="grid items-center border-b border-line bg-canvas/80 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
          style={{ gridTemplateColumns }}
          role="row"
        >
          {columns.map((col) => {
            const active = sort?.columnId === col.id;
            const align = ALIGN[col.align ?? 'left'];
            return (
              <div key={col.id} className={`flex items-center px-2 ${align}`} role="columnheader">
                {col.sortValue ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(col.id)}
                    className="inline-flex items-center gap-1 rounded py-0.5 hover:text-ink"
                  >
                    <span>{col.header}</span>
                    {active ? (
                      sort.dir === 'asc' ? <ArrowUp size={12} className="text-ink" /> : <ArrowDown size={12} className="text-ink" />
                    ) : (
                      <ArrowUpDown size={12} className="opacity-45" />
                    )}
                  </button>
                ) : (
                  col.header
                )}
              </div>
            );
          })}
        </div>

        {/* Virtualized body */}
        {sorted.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-ink-muted">{emptyMessage}</div>
        ) : (
          <div ref={parentRef} className="overflow-y-auto" style={{ maxHeight }}>
            <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
              {virtualizer.getVirtualItems().map((vRow) => {
                const row = sorted[vRow.index];
                const key = rowKey(row);
                const selected = selectedKey === key;
                const accent = rowAccent ? rowAccent(row) : 'none';
                return (
                  <div
                    key={key}
                    role="row"
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    onKeyDown={
                      onRowClick
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onRowClick(row);
                            }
                          }
                        : undefined
                    }
                    className={`absolute left-0 top-0 grid w-full items-center border-b border-line/80 px-3 text-sm transition-colors ${
                      onRowClick ? 'cursor-pointer' : ''
                    } ${selected ? 'bg-accent-bg/70 border-l-[3px] border-l-accent' : ACCENT_CLS[accent]}`}
                    style={{
                      height: vRow.size,
                      transform: `translateY(${vRow.start}px)`,
                      gridTemplateColumns,
                    }}
                  >
                    {columns.map((col) => (
                      <div key={col.id} className={`flex min-w-0 items-center px-2 ${ALIGN[col.align ?? 'left']}`} role="cell">
                        {col.render(row)}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
