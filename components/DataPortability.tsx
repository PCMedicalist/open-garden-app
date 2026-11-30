"use client";

import { useEffect, useRef, useState } from "react";
import {
  DATA_KEY, SCHEMA, emptyCollections, mergeEnvelope, migrateLegacy, parseEnvelope, serializeEnvelope,
  totalRecords, type Envelope,
} from "@/lib/garden-data";

export default function DataPortability() {
  const [current, setCurrent] = useState<Envelope | null>(null);
  const [report, setReport] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<{
    added: number; skippedIdentical: number; conflicts: { collection: string; id: string; reason: string }[];
    merged: Envelope;
  } | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (raw) {
        setCurrent(parseEnvelope(raw));
        setNotice("Using your unified data envelope.");
      } else {
        const { envelope, report: r } = migrateLegacy((k) => localStorage.getItem(k));
        setCurrent(envelope); setReport(r);
        setNotice("No unified envelope yet — previewing migration from your existing browser records. Nothing is written until you confirm.");
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Could not read local data"); }
  }, []);

  function confirmMigration() {
    if (!current) return;
    localStorage.setItem(DATA_KEY, serializeEnvelope(current));
    setNotice("Unified envelope saved. Your original per-tool records were left untouched as a rollback copy.");
    setError("");
  }

  function download() {
    if (!current) return;
    const blob = new Blob([serializeEnvelope(current)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `green-thumb-data-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    URL.revokeObjectURL(url);
  }

  async function inspect(file: File) {
    setError(""); setPreview(null);
    try {
      const incoming = parseEnvelope(await file.text());
      const base = current ?? { schema: SCHEMA, exportedAt: new Date().toISOString(), note: "", data: emptyCollections() } as Envelope;
      const result = mergeEnvelope(base, incoming);
      setPreview({ added: result.added, skippedIdentical: result.skippedIdentical, conflicts: result.conflicts, merged: result.merged });
    } catch (e) { setError(e instanceof Error ? e.message : "Could not read that file"); }
  }

  function applyImport() {
    if (!preview) return;
    localStorage.setItem(DATA_KEY, serializeEnvelope(preview.merged));
    setCurrent(preview.merged);
    setNotice(`Applied: ${preview.added} new record(s), ${preview.skippedIdentical} identical skipped, ${preview.conflicts.length} conflict(s). Original per-tool records were left untouched.`);
    setPreview(null);
    setError("");
  }

  return (
    <div className="mt-8 card">
      <h2 className="text-xl font-bold">One portable garden record</h2>
      <p className="mt-2 text-sm text-[#4d6b52]">
        All eight tools now share one versioned data file. You can export it, move it to another device you control, and import it back. Merging is by record id: identical records are skipped, conflicting ones are shown — never silently overwritten.
      </p>

      {error && <p className="mt-3 text-sm text-[#c2413a]">{error}</p>}
      {notice && <p className="mt-3 text-sm text-[#0e7a3d]">{notice}</p>}

      {current && (
        <div className="mt-5 rounded-lg border border-[#159447]/25 bg-[#eef7e9] p-4">
          <h3 className="font-bold">Current envelope</h3>
          <p className="mt-1 text-sm">Schema: <code>{current.schema}</code> · Records: <strong>{totalRecords(current)}</strong></p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
            {Object.entries(current.data).map(([k, rows]) => <div key={k}><span className="block text-[#4d6b52]">{k}</span><strong>{rows.length}</strong></div>)}
          </div>
        </div>
      )}

      {Object.keys(report).length > 0 && (
        <div className="mt-5 rounded-lg border border-[#d98324]/40 bg-[#fff6e4] p-4">
          <h3 className="font-bold text-[#a35b12]">Migration preview from your existing tools</h3>
          <ul className="mt-2 space-y-1 text-sm text-[#a35b12]">
            {Object.entries(report).map(([k, v]) => <li key={k}><strong>{k}:</strong> {v}</li>)}
          </ul>
          <button onClick={confirmMigration} className="mt-3 rounded-lg bg-[#159447] px-4 py-2 text-sm font-bold text-white">Confirm and save unified envelope</button>
          <p className="mt-2 text-xs">Your original records stay in place — this is additive, not destructive.</p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3 text-sm">
        <button onClick={download} disabled={!current} className="rounded-lg border-2 border-[#159447]/60 px-4 py-2 font-bold text-[#0e7a3d] disabled:opacity-40">Export one JSON file</button>
        <button onClick={() => fileRef.current?.click()} className="rounded-lg border-2 border-[#d98324]/60 px-4 py-2 font-bold text-[#a35b12]">Import &amp; preview</button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) await inspect(f); e.target.value = ""; }} />
      </div>

      {preview && (
        <div className="mt-5 rounded-lg border-2 border-[#159447]/40 bg-white p-4">
          <h3 className="font-bold">Dry-run result — nothing written yet</h3>
          <p className="mt-2 text-sm">New records: <strong>{preview.added}</strong> · Identical skipped: <strong>{preview.skippedIdentical}</strong> · Conflicts: <strong>{preview.conflicts.length}</strong></p>
          {preview.conflicts.length > 0 && (
            <ul className="mt-2 max-h-48 overflow-y-auto text-sm text-[#a35b12]">
              {preview.conflicts.map((c, i) => <li key={i}><strong>{c.collection}</strong> / {c.id}: {c.reason}</li>)}
            </ul>
          )}
          <button onClick={applyImport} className="mt-3 rounded-lg bg-[#159447] px-4 py-2 text-sm font-bold text-white">Apply this merge</button>
          <button onClick={() => setPreview(null)} className="mt-3 ml-3 text-sm text-[#4d6b52] underline">Discard preview</button>
        </div>
      )}

      <p className="mt-4 text-xs text-[#4d6b52]/90">Everything stays in this browser unless you export the file yourself. No account, no cloud, no automatic sync. Unknown schema versions are refused rather than guessed.</p>
    </div>
  );
}
