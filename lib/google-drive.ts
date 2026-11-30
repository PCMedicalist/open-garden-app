// Google Drive backup protocol — PURE logic. No secrets, no fetch, no DOM.
// OAuth 2.1 + PKCE (S256), drive.file scope only (files this app creates).
// The access token NEVER touches localStorage/sessionStorage. Storage of the
// token is the caller's in-memory responsibility.
//
// Config is opt-in: without a client ID every function fails loudly with setup
// instructions. There is no silent degradation to a fake "connected" state.

import type { Envelope } from "./garden-data";
import { serializeEnvelope } from "./garden-data";

export const GOOGLE_CLIENT_ID_ENV = "NEXT_PUBLIC_GOOGLE_DRIVE_CLIENT_ID";
export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";
export const DRIVE_FILE_NAME = "green-thumb-data-latest.json";
export const FOLDER_NAME = "Green Thumb Backups";
export const AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
export const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
export const DRIVE_API = "https://www.googleapis.com/drive/v3";
export const UPLOAD_ENDPOINT = "https://www.googleapis.com/upload/drive/v3/files";

export type DriveConfig = { clientId: string; redirectUri: string };

export function isConfigured(cfg: DriveConfig): boolean {
  return /^[A-Za-z0-9._-]+\.apps\.googleusercontent\.com$/.test(cfg.clientId.trim())
    && /^https:\/\//.test(cfg.redirectUri);
}

export function configError(): string {
  return `Google Drive backup is not configured. Set ${GOOGLE_CLIENT_ID_ENV} to a Google OAuth client ID (…apps.googleusercontent.com) with ${DRIVE_SCOPE} on an approved consent screen. Restore/back up via a local folder or JSON export until then.`;
}

/** PKCE code verifier: 32 random bytes, base64url — 43–128 chars per RFC 7636. */
export function makeVerifier(bytes: Uint8Array): string {
  if (bytes.length < 32) throw new Error("PKCE verifier needs at least 32 random bytes");
  return base64url(bytes);
}

/** S256 challenge: base64url(SHA-256(verifier)). Caller injects digest bytes. */
export function makeChallenge(verifier: string, digest: Uint8Array): string {
  if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) throw new Error("invalid PKCE verifier");
  if (digest.length !== 32) throw new Error("SHA-256 digest must be 32 bytes");
  return base64url(digest);
}

function base64url(bytes: Uint8Array): string {
  const b = typeof Buffer !== "undefined"
    ? Buffer.from(bytes).toString("base64")
    : btoa(String.fromCharCode(...bytes));
  return b.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function buildAuthUrl(cfg: DriveConfig, challenge: string, state: string): string {
  if (!isConfigured(cfg)) throw new Error(configError());
  if (!/^[A-Za-z0-9._~-]{43,128}$/.test(challenge)) throw new Error("invalid PKCE challenge");
  if (!state || state.length < 16) throw new Error("state must be at least 16 characters");
  const p = new URLSearchParams({
    client_id: cfg.clientId.trim(),
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    scope: DRIVE_SCOPE,
    code_challenge: challenge,
    code_challenge_method: "S256",
    state,
    access_type: "online", // no offline refresh token: nothing persistent on our side
    prompt: "consent",
  });
  return `${AUTH_ENDPOINT}?${p.toString()}`;
}

/** Validate the redirect callback: state must match and error must be absent. */
export function validateCallback(url: string, expectedState: string): { code: string } {
  const u = new URL(url);
  const err = u.searchParams.get("error");
  if (err) throw new Error(`Google authorization was denied or failed: ${err}`);
  const state = u.searchParams.get("state");
  if (!state || state !== expectedState) throw new Error("OAuth state mismatch — callback rejected");
  const code = u.searchParams.get("code");
  if (!code) throw new Error("no authorization code in callback");
  return { code };
}

/** Build the token exchange body. The client secret is deliberately absent (public client + PKCE). */
export function tokenRequest(cfg: DriveConfig, code: string, verifier: string): { url: string; init: RequestInit } {
  if (!isConfigured(cfg)) throw new Error(configError());
  return {
    url: TOKEN_ENDPOINT,
    init: {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: cfg.clientId.trim(), code, code_verifier: verifier,
        grant_type: "authorization_code", redirect_uri: cfg.redirectUri,
      }).toString(),
    },
  };
}

export type TokenResponse = { access_token: string; expires_in: number; token_type: string };

export function isTokenResponse(v: unknown): v is TokenResponse {
  if (!v || typeof v !== "object") return false;
  const t = v as Record<string, unknown>;
  return typeof t.access_token === "string" && !!t.access_token
    && typeof t.expires_in === "number" && t.expires_in > 0
    && typeof t.token_type === "string";
}

/** Multipart metadata + media body for a single-file create/update. */
export function uploadBody(env: Envelope, fileName: string = DRIVE_FILE_NAME): { metadata: string; media: string; boundary: string } {
  const boundary = `gt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  const metadata = JSON.stringify({ name: fileName, mimeType: "application/json" });
  return { metadata, media: serializeEnvelope(env), boundary };
}

/** Query for the app's own backup file only — drive.file scope cannot see others. */
export function findFileQuery(fileName: string = DRIVE_FILE_NAME): string {
  return `name='${fileName.replace(/'/g, "\\'")}' and trashed=false`;
}

export function revokeUrl(token: string): string {
  return `https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(token)}`;
}
