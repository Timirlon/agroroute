import { useState } from "react";
import { derive, flip, Head, Row, type Options } from "./HistoryRows";
export function Results(options: Options) {
  const [open, setOpen] = useState(new Set<number>());
  const toggle = (id: number) => setOpen((prev) => flip(prev, id));
  const { rows, summary } = derive(options);
  return (
    <>
      <p role="status">{summary}</p>
      <div className="scroll history-list">
        <table>
          <Head />
          <tbody>
            {rows.map((entry, index) => (
              <Row
                key={entry.id}
                entry={entry}
                expanded={open.has(entry.id)}
                toggle={toggle}
                index={index}
              />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
