"use client";

import { useEffect, useState } from "react";
import {
  buildAuthUrl, configError, DRIVE_API, DRIVE_FILE_NAME, findFileQuery, isConfigured,
  isTokenResponse, makeChallenge, makeVerifier, revokeUrl, tokenRequest, UPLOAD_ENDPOINT,
  validateCallback, type DriveConfig,
} from "@/lib/google-drive";
import { parseEnvelope, mergeEnvelope, SCHEMA, emptyCollections, type Envelope } from "@/lib/garden-data";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_DRIVE_CLIENT_ID ?? "";

type DriveProps = {
  current: Envelope | null;
  onNotice: (s: string) => void;
  onError: (s: string) => void;
  onPreview: (p: { added: number; skippedIdentical: number; conflicts: { collection: string; id: string; reason: string }[]; merged: Envelope }) => void;
};

export default function DriveBackup({ current, onNotice, onError, onPreview }: DriveProps) {
  // Token lives ONLY in this in-memory ref state — never localStorage/sessionStorage.
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const cfg: DriveConfig = { clientId: CLIENT_ID, redirectUri: typeof window !== "undefined" ? `${window.location.origin}/data` : "" };

  useEffect(() => { setReady(isConfigured(cfg)); }, [CLIENT_ID]);

  useEffect(() => {
    // OAuth callback: validate state, exchange code, discard URL params, keep token in memory.
    if (typeof window === "undefined") return;
    const callbackUrl = window.location.href; // capture BEFORE clearing params
    const q = new URLSearchParams(window.location.search);
    if (!q.has("code") && !q.has("error")) return;
    const expected = sessionStorage.getItem("gt-oauth-state");
    const verifier = sessionStorage.getItem("gt-oauth-verifier");
    sessionStorage.removeItem("gt-oauth-state");
    sessionStorage.removeItem("gt-oauth-verifier");
    window.history.replaceState({}, "", window.location.pathname);
    if (!expected || !verifier) { onError("OAuth session expired — start again."); return; }
    (async () => {
      try {
        const { code } = validateCallback(callbackUrl, expected);
        const req = tokenRequest(cfg, code, verifier);
        const res = await fetch(req.url, req.init);
        const json: unknown = await res.json();
        if (!res.ok || !isTokenResponse(json)) throw new Error((json as { error_description?: string })?.error_description ?? "token exchange failed");
        setToken((json as { access_token: string }).access_token);
        onNotice("Google Drive connected for this session. Token is held in memory only — it is never stored on disk by Green Thumb.");
      } catch (e) { onError(e instanceof Error ? e.message : "Google sign-in failed"); }
    })();
  }, []);

  function signIn() {
    try {
      if (!ready) { onError(configError()); return; }
      const bytes = new Uint8Array(32); crypto.getRandomValues(bytes);
      const verifier = makeVerifier(bytes);
      (async () => {
        const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
        const challenge = makeChallenge(verifier, digest);
        const stateBytes = new Uint8Array(24); crypto.getRandomValues(stateBytes);
        const state = Array.from(stateBytes, (b) => b.toString(16).padStart(2, "0")).join("");
        sessionStorage.setItem("gt-oauth-state", state);
        sessionStorage.setItem("gt-oauth-verifier", verifier);
        window.location.href = buildAuthUrl(cfg, challenge, state);
      })();
    } catch (e) { onError(e instanceof Error ? e.message : "Could not start Google sign-in"); }
  }

  async function backUp() {
    if (!current || !token) { onError("Connect Google Drive first."); return; }
    setBusy(true); onError("");
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const search = await fetch(`${DRIVE_API}/files?q=${encodeURIComponent(findFileQuery())}&spaces=drive&fields=files(id)`, { headers });
      if (!search.ok) throw new Error(`Drive file lookup failed (${search.status})`);
      const found = (await search.json()) as { files?: { id: string }[] };
      const boundary = `gt_${Date.now().toString(36)}`;
      const metadata = JSON.stringify({ name: DRIVE_FILE_NAME, mimeType: "application/json" });
      const parts = `--${boundary}\r\nContent-Type: application/json\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(current)}\r\n--${boundary}--`;
      const url = found.files?.length
        ? `${UPLOAD_ENDPOINT}/${found.files[0].id}?uploadType=multipart`
        : `${UPLOAD_ENDPOINT}?uploadType=multipart`;
      const res = await fetch(url, { method: found.files?.length ? "PATCH" : "POST", headers: { ...headers, "Content-Type": `multipart/related; boundary=${boundary}` }, body: parts });
      if (!res.ok) throw new Error(`Drive upload failed (${res.status})`);
      onNotice(`Backed up ${Object.values(current.data).flat().length} record(s) to your Google Drive as ${DRIVE_FILE_NAME}.`);
    } catch (e) { onError(e instanceof Error ? e.message : "Backup failed"); }
    finally { setBusy(false); }
  }

  async function restore() {
    if (!token) { onError("Connect Google Drive first."); return; }
    setBusy(true); onError("");
    try {
      const search = await fetch(`${DRIVE_API}/files?q=${encodeURIComponent(findFileQuery())}&spaces=drive&fields=files(id)`, { headers: { Authorization: `Bearer ${token}` } });
      if (!search.ok) throw new Error(`Drive file lookup failed (${search.status})`);
      const found = (await search.json()) as { files?: { id: string }[] };
      if (!found.files?.length) throw new Error("No Green Thumb backup found in your Drive.");
      const file = await fetch(`${DRIVE_API}/files/${found.files[0].id}?alt=media`, { headers: { Authorization: `Bearer ${token}` } });
      if (!file.ok) throw new Error(`Drive download failed (${file.status})`);
      const incoming = parseEnvelope(await file.text());
      const base = current ?? { schema: SCHEMA, exportedAt: new Date().toISOString(), note: "", data: emptyCollections() };
      const result = mergeEnvelope(base, incoming);
      onPreview({ added: result.added, skippedIdentical: result.skippedIdentical, conflicts: result.conflicts, merged: result.merged });
      onNotice("Drive backup read. Review the dry-run below — nothing changes until you apply it.");
    } catch (e) { onError(e instanceof Error ? e.message : "Restore failed"); }
    finally { setBusy(false); }
  }

  async function disconnect() {
    if (token) { try { await fetch(revokeUrl(token), { method: "POST" }); } catch { /* local disconnect still proceeds */ } }
    setToken(null); setStatus(""); onNotice("Google Drive disconnected for this session.");
  }

  return (
    <div className="mt-6 rounded-lg border border-[#159447]/30 bg-white/70 p-4">
      <h3 className="font-bold">Optional: Google Drive backup</h3>
      <p className="mt-1 text-xs text-[#4d6b52]">
        Opt-in only. Uses Google sign-in with the narrow <code>drive.file</code> scope — the app can touch only the one backup file it creates, never your other Drive files. The access token stays in memory; Green Thumb never stores it, has no account system, and never uploads anything automatically.
      </p>
      {!ready && (
        <p className="mt-2 rounded bg-[#fff6e4] p-2 text-xs text-[#a35b12]">
          Not configured. {configError()} Local folder backup and JSON export remain fully available.
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-3 text-sm">
        {!token ? (
          <button onClick={signIn} disabled={!ready || busy} className="rounded-lg border-2 border-[#159447]/60 px-4 py-2 font-bold text-[#0e7a3d] disabled:opacity-40">Connect Google Drive</button>
        ) : (
          <>
            <button onClick={backUp} disabled={!current || busy} className="rounded-lg bg-[#159447] px-4 py-2 font-bold text-white disabled:opacity-40">Back up to Drive</button>
            <button onClick={restore} disabled={busy} className="rounded-lg border-2 border-[#d98324]/60 px-4 py-2 font-bold text-[#a35b12] disabled:opacity-40">Restore from Drive</button>
            <button onClick={disconnect} className="text-sm text-[#4d6b52] underline">Disconnect</button>
          </>
        )}
      </div>
      {status && <p className="mt-2 text-xs">{status}</p>}
      <p className="mt-2 text-xs text-[#4d6b52]/85">Google Drive must be enabled in your Google account. Enterprise/workspace accounts may block this app until an administrator approves it.</p>
    </div>
  );
}
