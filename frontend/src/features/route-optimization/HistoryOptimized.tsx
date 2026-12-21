import { memo, useCallback, useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { derive, flip, Head, Row, type Options } from "./HistoryRows";
const StableRow = memo(Row);
function Space({ height }: { height: number }) {
  return height > 0 ? (
    <tr aria-hidden="true">
      <td colSpan={5} style={{ height, padding: 0, border: 0 }} />
    </tr>
  ) : null;
}
export function Results({ entries, search, criterion, source, sort }: Options) {
  const [open, setOpen] = useState(new Set<number>());
  const toggle = useCallback(
    (id: number) => setOpen((prev) => flip(prev, id)),
    [],
  );
  const { rows, summary } = useMemo(
    () => derive({ entries, search, criterion, source, sort }),
    [entries, search, criterion, source, sort],
  );
  const viewport = useRef<HTMLDivElement>(null);
  const list = useVirtualizer({
    count: rows.length,
    getScrollElement: () => viewport.current,
    estimateSize: () => 52,
    overscan: 6,
    getItemKey: useCallback((i: number) => rows[i].id, [rows]),
  });
  const visible = list.getVirtualItems();
  const last = visible.at(-1);
  return (
    <>
      <p role="status">{summary}</p>
      <div ref={viewport} className="scroll history-list">
        <table>
          <Head />
          <tbody>
            <Space height={visible[0]?.start ?? 0} />
            {visible.map(({ index, key }) => (
              <StableRow
                key={key}
                entry={rows[index]}
                index={index}
                expanded={open.has(rows[index].id)}
                toggle={toggle}
                measure={list.measureElement}
              />
            ))}
            <Space height={last ? list.getTotalSize() - last.end : 0} />
          </tbody>
        </table>
      </div>
    </>
  );
}
