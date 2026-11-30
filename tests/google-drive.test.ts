import { test } from "node:test";
import * as assert from "node:assert/strict";
import {
  buildAuthUrl, configError, DRIVE_SCOPE, findFileQuery, GOOGLE_CLIENT_ID_ENV, isConfigured, isTokenResponse,
  makeChallenge, makeVerifier, revokeUrl, tokenRequest, uploadBody, validateCallback,
} from "../lib/google-drive";
import { migrateLegacy } from "../lib/garden-data";

const cfg = { clientId: "gt-app.apps.googleusercontent.com", redirectUri: "https://greenthumb-data.vercel.app/data" };
const digest = new Uint8Array(32).fill(7);

test("config gate fails loudly without a real client ID", () => {
  assert.equal(isConfigured(cfg), true);
  assert.equal(isConfigured({ ...cfg, clientId: "not-a-client-id" }), false);
  assert.equal(isConfigured({ ...cfg, redirectUri: "http://localhost:3000/data" }), false);
  assert.match(configError(), /NEXT_PUBLIC_GOOGLE_DRIVE_CLIENT_ID/);
  assert.throws(() => buildAuthUrl({ ...cfg, clientId: "" }, "x".repeat(43), "s".repeat(20)), /not configured/);
});

test("PKCE verifier and S256 challenge are correct and bounded", () => {
  const v = makeVerifier(new Uint8Array(32).fill(1));
  assert.equal(v.length, 43);
  assert.match(v, /^[A-Za-z0-9_-]+$/);
  assert.equal(makeChallenge(v, digest).length, 43);
  assert.throws(() => makeVerifier(new Uint8Array(16)), /32 random bytes/);
  assert.throws(() => makeChallenge("short", digest), /invalid PKCE verifier/);
});

test("auth URL carries least-privilege scope and PKCE, no client secret", () => {
  const url = new URL(buildAuthUrl(cfg, makeChallenge(makeVerifier(new Uint8Array(32).fill(2)), digest), "state-value-1234567890"));
  assert.equal(url.origin + url.pathname, "https://accounts.google.com/o/oauth2/v2/auth");
  assert.equal(url.searchParams.get("scope"), DRIVE_SCOPE);
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  assert.equal(url.searchParams.get("access_type"), "online");
  assert.equal(url.searchParams.get("client_secret"), null);
  assert.equal(url.searchParams.get("state"), "state-value-1234567890");
  assert.throws(() => buildAuthUrl(cfg, "bad", "state-value-1234567890"), /invalid PKCE challenge/);
});

test("callback validation rejects state mismatch and provider errors", () => {
  const good = "https://greenthumb-data.vercel.app/data?code=abc&state=xyz-state-1234567890";
  assert.deepEqual(validateCallback(good, "xyz-state-1234567890"), { code: "abc" });
  assert.throws(() => validateCallback(good, "different-state-123456"), /state mismatch/);
  assert.throws(() => validateCallback("https://greenthumb-data.vercel.app/data?error=access_denied&state=s", "s"), /denied/);
});

test("token exchange uses PKCE with no secret and validates responses", () => {
  const v = makeVerifier(new Uint8Array(32).fill(3));
  const req = tokenRequest(cfg, "the-code", v);
  assert.equal(req.url, "https://oauth2.googleapis.com/token");
  const body = new URLSearchParams(String(req.init.body));
  assert.equal(body.get("code_verifier"), v);
  assert.equal(body.get("client_secret"), null);
  assert.equal(isTokenResponse({ access_token: "t", expires_in: 3600, token_type: "Bearer" }), true);
  assert.equal(isTokenResponse({ access_token: "t" }), false);
});

test("upload body is a real serialized envelope; queries are scoped to our file", () => {
  const env = migrateLegacy(() => null).envelope;
  const body = uploadBody(env);
  assert.match(body.media, /green-thumb-data-v1/);
  assert.match(body.metadata, /application\/json/);
  assert.match(body.boundary, /^gt_/);
  assert.match(findFileQuery(), /name='green-thumb-data-latest\.json'/);
  assert.match(findFileQuery("a'b.json"), /a\\'b/);
  assert.match(revokeUrl("tok en"), /token=tok%20en/);
  assert.equal(GOOGLE_CLIENT_ID_ENV, "NEXT_PUBLIC_GOOGLE_DRIVE_CLIENT_ID");
});
