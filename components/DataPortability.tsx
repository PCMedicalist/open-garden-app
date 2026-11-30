"use client";

import { useEffect, useRef, useState } from "react";
import {
  DATA_KEY, SCHEMA, emptyCollections, mergeEnvelope, migrateLegacy, parseEnvelope, serializeEnvelope,
  totalRecords, type Envelope,
} from "@/lib/garden-data";
import { archiveFilename, backupFilename, canUseFolderSync } from "@/lib/folder-sync";
import DriveBackup from "@/components/DriveBackup";

type DirHandle = {
  name: string;
  getFileHandle: (name: string, opts?: { create?: boolean }) => Promise<{
    getFile: () => Promise<File>;
    createWritable: () => Promise<{ write: (data: string) => Promise<void>; close: () => Promise<void> }>;
  }>;
};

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
  const dirRef = useRef<DirHandle | null>(null);
  const [folderName, setFolderName] = useState("");
  const [folderSupported, setFolderSupported] = useState<boolean | null>(null);

  useEffect(() => {
    const has = typeof window !== "undefined" && "showDirectoryPicker" in window;
    setFolderSupported(canUseFolderSync(has));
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

  async function connectFolder() {
    setError("");
    try {
      // Capability is checked at runtime; the API is not in the TS DOM lib here.
      const picker = (window as unknown as { showDirectoryPicker?: () => Promise<DirHandle> }).showDirectoryPicker;
      if (!picker) { setError("This browser does not support folder access. Use Export/Import, or use Chrome/Edge with a Google Drive desktop-sync folder."); return; }
      const handle = await picker();
      dirRef.current = handle; setFolderName(handle.name);
      setNotice(`Connected to folder "${handle.name}". Nothing is written until you choose Back up or Restore.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Folder access was cancelled"); }
  }

  async function backupToFolder() {
    if (!current) return;
    if (!dirRef.current) { setError("Connect a folder first."); return; }
    setError("");
    try {
      const file = await dirRef.current.getFileHandle(backupFilename(), { create: true });
      const writable = await file.createWritable();
      await writable.write(serializeEnvelope(current));
      await writable.close();
      const archive = await dirRef.current.getFileHandle(archiveFilename(current), { create: true });
      const aw = await archive.createWritable();
      await aw.write(serializeEnvelope(current));
      await aw.close();
      setNotice(`Backed up ${totalRecords(current)} record(s) to "${folderName}" as ${backupFilename()} and a dated archive.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Backup failed"); }
  }

  async function restoreFromFolder() {
    setError(""); setPreview(null);
    try {
      if (!dirRef.current) { setError("Connect a folder first."); return; }
      const file = await dirRef.current.getFileHandle(backupFilename());
      const text = await (await file.getFile()).text();
      const incoming = parseEnvelope(text);
      const base = current ?? { schema: SCHEMA, exportedAt: new Date().toISOString(), note: "", data: emptyCollections() } as Envelope;
      const result = mergeEnvelope(base, incoming);
      setPreview({ added: result.added, skippedIdentical: result.skippedIdentical, conflicts: result.conflicts, merged: result.merged });
      setNotice("Folder backup read. Review the dry-run below — nothing is written until you apply it.");
    } catch (e) { setError(e instanceof Error ? e.message : "No readable backup in that folder"); }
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

      <div className="mt-6 rounded-lg border border-[#159447]/30 bg-white/70 p-4">
        <h3 className="font-bold">Back up to a folder you control</h3>
        <p className="mt-1 text-xs text-[#4d6b52]">
          Point this at a folder synced by Google Drive, Dropbox or OneDrive desktop — or any local folder. Green Thumb writes one predictable file and a dated archive. No account, no OAuth, no automatic upload.
        </p>
        {folderSupported === false && (
          <p className="mt-2 text-xs text-[#a35b12]">Folder access is not available in this browser. Export/Import still works everywhere — point the downloaded file at your synced Drive folder manually.</p>
        )}
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <button onClick={connectFolder} disabled={folderSupported !== true} className="rounded-lg border-2 border-[#159447]/60 px-4 py-2 font-bold text-[#0e7a3d] disabled:opacity-40">Connect folder</button>
          <button onClick={backupToFolder} disabled={!current || !folderName} className="rounded-lg bg-[#159447] px-4 py-2 font-bold text-white disabled:opacity-40">Back up now</button>
          <button onClick={restoreFromFolder} disabled={!current || !folderName} className="rounded-lg border-2 border-[#d98324]/60 px-4 py-2 font-bold text-[#a35b12] disabled:opacity-40">Restore from folder</button>
        </div>
        {folderName && <p className="mt-2 text-xs text-[#4d6b52]">Connected: <strong>{folderName}</strong></p>}
      </div>

      <DriveBackup
        current={current}
        onNotice={(s) => { setNotice(s); setError(""); }}
        onError={(s) => setError(s)}
        onPreview={(p) => { setPreview(p); }}
      />

      <p className="mt-4 text-xs text-[#4d6b52]/90">Everything stays in this browser unless you export the file yourself. No account, no cloud, no automatic sync. Unknown schema versions are refused rather than guessed.</p>
    </div>
  );
}
