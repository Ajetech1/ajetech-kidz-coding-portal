"use client";
import { Download, Printer } from "lucide-react";

// Print / Download PDF both use the browser print dialog
// ("Save as PDF" in the destination picker downloads the report).
export default function PrintButtons() {
  return (
    <>
      <button type="button" className="btn-ghost" onClick={() => window.print()}>
        <Printer size={16} /> Print Report
      </button>
      <button type="button" className="btn-violet" onClick={() => window.print()}>
        <Download size={16} /> Download PDF
      </button>
    </>
  );
}
