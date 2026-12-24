const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { dormLabel } = require('@librechat/api');
const { createModels, createMethods } = require('@librechat/data-schemas');
const { silentExit } = require('./helpers');
const connect = require('./connect');

/**
 * Publishes a student directory snapshot for the "where does X live" lookup.
 *
 * Usage: npm run import-directory -- <snapshot.json>
 *
 * The file is a JSON array produced by `directory_sync/export.mjs` (or by hand):
 *   { "uid": "jdoe1", "firstName": "Jane", "lastName": "Doe", "gradYear": 2027,
 *     "dorm": "Willets", "room": "214", "showProfile": true, "showDorm": true }
 *
 * Privacy flags fail closed: a student is published only when `showProfile` is
 * `true`, and their housing only when `showDorm` is `true` (otherwise they are kept
 * without housing). Students with no dorm (off campus, on leave) and usernames in
 * `DIRECTORY_OPTOUT_UIDS` are dropped. ITS dorm codes such as `WILLET` are mapped
 * to their display names.
 */

const asText = (value) => (typeof value === 'string' ? value.trim() : '');

/** Only an explicit yes publishes; null, 0, "0" or a missing flag keep the data hidden. */
const isShown = (value) => value === true || value === 1 || value === '1' || value === 'true';

const optOutUids = () =>
  new Set(
    (process.env.DIRECTORY_OPTOUT_UIDS ?? '')
      .split(',')
      .map((uid) => uid.trim().toLowerCase())
      .filter(Boolean),
  );

const asYear = (value) => {
  const year = Number.parseInt(String(value ?? ''), 10);
  return Number.isInteger(year) && year > 1900 ? year : undefined;
};

/** @returns {import('@librechat/data-schemas').DirectoryEntry | undefined} */
const toEntry = (row, optedOut = new Set()) => {
  const uid = asText(row.uid ?? row.USER_ID).toLowerCase();
  const firstName = asText(row.firstName ?? row.FIRST_NAME);
  const lastName = asText(row.lastName ?? row.LAST_NAME);
  if (!uid || !firstName || !lastName || !isShown(row.showProfile) || optedOut.has(uid)) {
    return undefined;
  }
  const dormHidden = !isShown(row.showDorm);
  const dorm = asText(row.dorm ?? row.DORM);
  const room = asText(row.room ?? row.DORM_ROOM);
  if (!dormHidden && !dorm) {
    return undefined;
  }
  return {
    uid,
    firstName,
    lastName,
    gradYear: asYear(row.gradYear ?? row.GRAD_YEAR),
    dorm: dormHidden ? undefined : dormLabel(dorm),
    room: dormHidden || !room ? undefined : room,
    dormHidden,
  };
};

/** Keeps the first entry per uid so one repeated ITS row cannot fail the whole snapshot. */
const dedupeByUid = (entries) => {
  const byUid = new Map();
  const duplicates = new Set();
  for (const entry of entries) {
    if (byUid.has(entry.uid)) {
      duplicates.add(entry.uid);
      continue;
    }
    byUid.set(entry.uid, entry);
  }
  return { entries: Array.from(byUid.values()), duplicates: Array.from(duplicates) };
};

(async () => {
  const file = process.argv[2];
  if (!file) {
    console.red('Usage: npm run import-directory -- <snapshot.json>');
    silentExit(1);
  }
  const rows = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
  if (!Array.isArray(rows)) {
    console.red('Snapshot must be a JSON array');
    silentExit(1);
  }
  const optedOut = optOutUids();
  const { entries, duplicates } = dedupeByUid(
    rows.map((row) => toEntry(row, optedOut)).filter(Boolean),
  );
  console.purple(`Read ${rows.length} rows, ${entries.length} publishable entries`);
  if (duplicates.length > 0) {
    console.orange(
      `Dropped repeated rows for ${duplicates.length} uid(s), kept the first: ${duplicates.join(', ')}`,
    );
  }

  await connect();
  createModels(mongoose);
  const { replaceDirectory } = createMethods(mongoose);
  const result = await replaceDirectory(entries);
  console.green(
    `Published snapshot ${result.snapshot}: inserted ${result.inserted}, removed ${result.removed} old rows`,
  );
  silentExit(0);
})().catch((error) => {
  console.error(error);
  silentExit(1);
});
