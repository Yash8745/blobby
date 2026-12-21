import type { ReactNode } from "react";

export type Sheet = { kind: string; title: string };

/* A card face with up to three sheets tucked behind it. Hovering the card (or
   focusing it) fans the sheets up out of the top, like opening a folder. The sheets
   repeat what the linked page lists, so screen readers skip them. */
export default function Folder({ sheets, children }: { sheets: Sheet[]; children: ReactNode }) {
  return (
    <span className="folder">
      <span className="folder-sheets" aria-hidden="true">
        {sheets.slice(0, 3).map((sheet, i) => (
          <span key={`${sheet.kind}-${sheet.title}`} className={`folder-sheet folder-sheet--${i + 1}`}>
            <span className="folder-sheet-kind">{sheet.kind}</span>
            <span className="folder-sheet-title">{sheet.title}</span>
          </span>
        ))}
      </span>
      <span className="folder-face">{children}</span>
    </span>
  );
}
