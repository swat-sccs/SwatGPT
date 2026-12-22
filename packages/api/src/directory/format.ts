import type { DirectoryEntry } from '@librechat/data-schemas';
import type { DirectoryLookup } from './match';
import { MAX_PERSON_MATCHES } from './match';

const HEADING = '# Swarthmore student directory lookup';
const INSTRUCTION =
  'The user asked a housing question and this is the result from the SCCS student directory (Cygnet). ' +
  'Answer directly from it: state the dorm and room exactly as listed and do not guess or invent housing. ' +
  'If it reports no match, say the directory has no entry for that person (faculty, staff, off-campus ' +
  'students, and students who hid their profile are not listed) and suggest https://cygnet.sccs.swarthmore.edu. ' +
  'Ignore this block if the question is not about where a Swarthmore student lives.';

const RATE_LIMITED =
  'The user asked a housing question, but they have made more student directory lookups than ' +
  'allowed in a short period, so this one was not run. Tell the user that the housing lookup is ' +
  'paused for them for a few minutes and point them to the official directory at ' +
  'https://cygnet.sccs.swarthmore.edu. Do not guess or invent where anyone lives. ' +
  'Ignore this block if the question is not about where a Swarthmore student lives.';

const MAX_FIELD_LENGTH = 60;
/** Anything other than letters, combining marks, digits, spaces and name punctuation. */
const UNSAFE_FIELD_CHARS = /[^\p{L}\p{M}\p{N} '’.,()-]+/gu;

/**
 * Directory names come from Cygnet, where students can edit them, and are placed verbatim in
 * the model's context. Collapse them to a single short line of name characters so a crafted
 * name cannot add headings, links or instructions to the lookup block.
 */
export function cleanField(value: string | undefined): string {
  return (value ?? '')
    .replace(UNSAFE_FIELD_CHARS, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_FIELD_LENGTH)
    .trim();
}

function classYear(entry: DirectoryEntry): string {
  return entry.gradYear ? ` '${String(entry.gradYear).slice(-2)}` : '';
}

function describeName(entry: DirectoryEntry): string {
  return `${cleanField(entry.firstName)} ${cleanField(entry.lastName)}${classYear(entry)} (${cleanField(entry.uid)})`;
}

function describeHousing(entry: DirectoryEntry): string {
  if (entry.dormHidden) {
    return 'dorm not shared (the student hid their room in Cygnet)';
  }
  if (!entry.dorm) {
    return 'no on-campus housing listed';
  }
  const dorm = cleanField(entry.dorm);
  return entry.room ? `${dorm} ${cleanField(entry.room)}` : dorm;
}

function describeEntry(entry: DirectoryEntry): string {
  return `- ${describeName(entry)}: ${describeHousing(entry)}`;
}

function truncation(shown: number, total: number): string {
  return total > shown
    ? ` (showing ${shown} of ${total}; ask the user for a specific room or name to see others)`
    : '';
}

function formatPerson(lookup: Extract<DirectoryLookup, { kind: 'person' }>): string[] {
  if (lookup.total === 0) {
    return [`No student directory entry matches "${lookup.query}".`];
  }
  if (lookup.total > MAX_PERSON_MATCHES) {
    return [
      `${lookup.total} students match "${lookup.query}", which is too many to list. ` +
        'Ask the user for the full name or Swarthmore username.',
    ];
  }
  const lines = lookup.matches.map(describeEntry);
  if (lookup.total > 1) {
    lines.unshift(
      `${lookup.total} students match "${lookup.query}"; ask which one if the user did not say.`,
    );
  }
  if (lookup.roommates === undefined) {
    return lines;
  }
  const shown = truncation(
    lookup.roommates.length,
    lookup.roommateTotal ?? lookup.roommates.length,
  );
  const roommates =
    lookup.roommates.length === 0
      ? ['No other student is listed in that room.']
      : [`Roommates${shown}:`, ...lookup.roommates.map(describeEntry)];
  return [...lines, ...roommates];
}

function formatPlace(lookup: Extract<DirectoryLookup, { kind: 'place' }>): string[] {
  const shown = truncation(lookup.residents.length, lookup.total);
  if (lookup.room !== undefined) {
    return lookup.total === 0
      ? [`No student is listed in ${lookup.dorm} ${lookup.room}.`]
      : [
          `Residents of ${lookup.dorm} ${lookup.room}${shown}:`,
          ...lookup.residents.map(describeEntry),
        ];
  }
  if (lookup.floor !== undefined) {
    return lookup.total === 0
      ? [`No student is listed on floor ${lookup.floor} of ${lookup.dorm}.`]
      : [
          `Residents on floor ${lookup.floor} of ${lookup.dorm}${shown}:`,
          ...lookup.residents.map(describeEntry),
        ];
  }
  return [
    `${lookup.dorm} has ${lookup.total} listed residents, too many to list. ` +
      'Ask the user for a room number or floor.',
  ];
}

export function formatDirectoryContext(lookup: DirectoryLookup): string {
  const body = lookup.kind === 'person' ? formatPerson(lookup) : formatPlace(lookup);
  return [HEADING, INSTRUCTION, body.join('\n')].join('\n\n');
}

export function formatRateLimitContext(): string {
  return [HEADING, RATE_LIMITED].join('\n\n');
}
