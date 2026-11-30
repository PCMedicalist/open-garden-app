// Local folder backup naming — PURE logic. No browser APIs, no network.
// One deterministic, collision-resistant name per envelope so a folder never
// accumulates ambiguous backups, and an ISO timestamp from the envelope itself.

import type { Envelope } from "./garden-data";

export const BACKUP_PREFIX = "green-thumb-data-";
export const BACKUP_SUFFIX = ".json";

/** Fixed, predictable filename for "one backup per folder" flows (Drive, folder sync). */
export function backupFilename(): string {
  return `${BACKUP_PREFIX}latest${BACKUP_SUFFIX}`;
}

/** Date-stamped archive name, derived from the envelope's real export time. */
export function archiveFilename(env: Envelope): string {
  const stamp = new Date(env.exportedAt).toISOString().slice(0, 19).replace(/[:T]/g, "-");
  return `${BACKUP_PREFIX}${stamp}${BACKUP_SUFFIX}`;
}

export function isBackupName(name: string): boolean {
  return name.startsWith(BACKUP_PREFIX) && name.endsWith(BACKUP_SUFFIX) && name.length > BACKUP_PREFIX.length + BACKUP_SUFFIX.length;
}

/** True when the browser can use the File System Access API. Pure predicate for tests. */
export function canUseFolderSync(hasShowDirectoryPicker: boolean): boolean {
  return hasShowDirectoryPicker;
}
