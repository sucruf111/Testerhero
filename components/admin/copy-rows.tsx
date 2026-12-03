"use client";

import { useState } from "react";
import { Check, ClipboardCopy } from "lucide-react";
import { buttonClass } from "@/components/ui/button";

type Cell = string | number | null | undefined;

type Props = {
  headers: string[];
  rows: Cell[][];
  /** Spalten, die in der Tabelle Text bleiben müssen (z. B. PLZ wegen führender Null), als Index */
  textColumns?: number[];
  label?: string;
  variant?: "primary" | "secondary" | "dark";
  className?: string;
};

const clean = (v: Cell) =>
  String(v ?? "")
    .replace(/[\t\r\n]+/g, " ")
    .trim();
const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Kopiert eine Tabelle so in die Zwischenablage, dass sie sich in Excel oder Google Sheets
 * direkt einfügen lässt: jede Angabe landet in einer eigenen Zelle.
 *
 * Es werden zwei Formate abgelegt:
 * - reiner Text mit Tabulatoren (funktioniert überall)
 * - eine HTML-Tabelle, in der Text-Spalten als Text markiert sind, damit „01067“ nicht zu „1067“ wird
 */
export function CopyRows({ headers, rows, textColumns = [], label = "Tabelle kopieren", variant = "secondary", className }: Props) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");

  const copy = async () => {
    const table = [headers, ...rows].map((r) => r.map(clean));
    const tsv = table.map((r) => r.join("\t")).join("\n");
    const html =
      `<meta charset="utf-8"><table>` +
      table
        .map((r, ri) => {
          const cells = r.map((c, ci) => {
            const text = escapeHtml(c);
            if (ri === 0) return `<th>${text}</th>`;
            if (textColumns.includes(ci)) {
              // Excel liest mso-number-format, Google Sheets liest data-sheets-value
              const sheets = escapeHtml(JSON.stringify({ "1": 2, "2": c }));
              return `<td style="mso-number-format:'\\@'" data-sheets-value="${sheets}">${text}</td>`;
            }
            return `<td>${text}</td>`;
          });
          return `<tr>${cells.join("")}</tr>`;
        })
        .join("") +
      `</table>`;

    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/plain": new Blob([tsv], { type: "text/plain" }),
            "text/html": new Blob([html], { type: "text/html" }),
          }),
        ]);
      } else {
        await navigator.clipboard.writeText(tsv);
      }
      setState("done");
    } catch {
      try {
        await navigator.clipboard.writeText(tsv);
        setState("done");
      } catch {
        setState("error");
      }
    }
    setTimeout(() => setState("idle"), 2500);
  };

  return (
    <button type="button" onClick={copy} disabled={rows.length === 0} className={buttonClass(variant, "sm", className)}>
      {state === "done" ? <Check /> : <ClipboardCopy />}
      {state === "done"
        ? `${rows.length} ${rows.length === 1 ? "Zeile" : "Zeilen"} kopiert`
        : state === "error"
          ? "Kopieren nicht möglich"
          : label}
    </button>
  );
}
