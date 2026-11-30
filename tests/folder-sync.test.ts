import { test } from "node:test";
import * as assert from "node:assert/strict";
import { archiveFilename, BACKUP_PREFIX, backupFilename, canUseFolderSync, isBackupName } from "../lib/folder-sync";
import { migrateLegacy } from "../lib/garden-data";

const env = migrateLegacy(() => null).envelope;
env.exportedAt = "2026-11-30T03:45:05.097Z";

test("backup filenames are predictable and identified correctly", () => {
  assert.equal(backupFilename(), "green-thumb-data-latest.json");
  assert.equal(archiveFilename(env), "green-thumb-data-2026-11-30-03-45-05.json");
  assert.equal(isBackupName(backupFilename()), true);
  assert.equal(isBackupName(archiveFilename(env)), true);
  assert.equal(isBackupName("notes.json"), false);
  assert.equal(isBackupName(BACKUP_PREFIX + ".json"), false);
});

test("folder sync is opt-in by capability, never assumed", () => {
  assert.equal(canUseFolderSync(true), true);
  assert.equal(canUseFolderSync(false), false);
});
