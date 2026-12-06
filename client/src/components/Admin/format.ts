import type { TAdminUsageBucket, TAdminUsageRange } from 'librechat-data-provider';

export const EMPTY_VALUE = '—';

const compact = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 });
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const hourTick = new Intl.DateTimeFormat(undefined, { hour: 'numeric' });
/** Day buckets are UTC midnights on the server, so their labels must be read in UTC too. */
const dayTick = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const dayLabel = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });

type Nullable = number | null | undefined;

export const formatCompact = (value: Nullable): string =>
  value == null ? EMPTY_VALUE : compact.format(value);

export const formatInt = (value: Nullable): string =>
  value == null ? EMPTY_VALUE : integer.format(value);

export const formatRate = (rate: Nullable): string =>
  rate == null ? EMPTY_VALUE : percent.format(rate);

export const formatMs = (ms: Nullable): string => {
  if (ms == null) {
    return EMPTY_VALUE;
  }
  if (ms < 1000) {
    return `${Math.round(ms)} ms`;
  }
  return `${(ms / 1000).toFixed(ms < 10000 ? 2 : 1)} s`;
};

export const formatDate = (iso: string | null | undefined): string =>
  iso ? dateTime.format(new Date(iso)) : EMPTY_VALUE;

const relative = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

const RELATIVE_UNITS: ReadonlyArray<{ unit: Intl.RelativeTimeFormatUnit; ms: number }> = [
  { unit: 'minute', ms: 60 * 1000 },
  { unit: 'hour', ms: 60 * 60 * 1000 },
  { unit: 'day', ms: 24 * 60 * 60 * 1000 },
];

/** "5 minutes ago" / "in 2 days", in the largest of minute, hour or day that fits. */
export const formatRelative = (iso: string, now: number = Date.now()): string => {
  const diff = new Date(iso).getTime() - now;
  const magnitude = Math.abs(diff);
  if (magnitude < RELATIVE_UNITS[0].ms) {
    return relative.format(0, 'second');
  }
  const fit = RELATIVE_UNITS.filter((candidate) => magnitude >= candidate.ms).at(-1);
  const { unit, ms } = fit ?? RELATIVE_UNITS[0];
  return relative.format(Math.trunc(diff / ms), unit);
};

export const formatTick = (iso: string, bucket: TAdminUsageBucket): string =>
  (bucket === 'hour' ? hourTick : dayTick).format(new Date(iso));

/** Full label for one bucket: the local hour it starts at, or the UTC day it covers. */
export const formatBucket = (iso: string, bucket: TAdminUsageBucket): string =>
  bucket === 'hour' ? formatDate(iso) : dayLabel.format(new Date(iso));

export const ratio = (numerator: number, denominator: number): number | null =>
  denominator > 0 ? numerator / denominator : null;

export type TRangePreset = '24h' | '7d' | '30d' | 'all';

export const RANGE_PRESETS: readonly TRangePreset[] = ['24h', '7d', '30d', 'all'];

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

const presetDurations: Record<Exclude<TRangePreset, 'all'>, number> = {
  '24h': DAY_MS,
  '7d': 7 * DAY_MS,
  '30d': 30 * DAY_MS,
};

export const bucketFor = (preset: TRangePreset): TAdminUsageBucket =>
  preset === '24h' ? 'hour' : 'day';

const bucketDurations: Record<TAdminUsageBucket, number> = { hour: HOUR_MS, day: DAY_MS };

export const floorToMinute = (ms: number): number => Math.floor(ms / MINUTE_MS) * MINUTE_MS;

const floorToBucket = (ms: number, bucket: TAdminUsageBucket): number =>
  Math.floor(ms / bucketDurations[bucket]) * bucketDurations[bucket];

/**
 * Builds ISO bounds for a preset. The end is aligned to the minute so query keys stay stable; the
 * start is aligned to the preset's bucket (UTC day or hour) so the first bar covers a whole bucket
 * instead of a misleadingly low partial one.
 */
export const rangeFor = (preset: TRangePreset, now: number = Date.now()): TAdminUsageRange => {
  const to = floorToMinute(now);
  if (preset === 'all') {
    return { to: new Date(to).toISOString(), all: true };
  }
  const from = floorToBucket(to - presetDurations[preset], bucketFor(preset));
  return { from: new Date(from).toISOString(), to: new Date(to).toISOString() };
};

const toLocalInput = (iso: string): string => {
  const date = new Date(iso);
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

export const fromLocalInput = (value: string): string | undefined =>
  value ? new Date(value).toISOString() : undefined;

export const toDateInput = (iso: string | undefined): string => (iso ? toLocalInput(iso) : '');

type CsvValue = string | number | boolean | null | undefined;

const CSV_SPECIAL = /[",\r\n]/;
/** Leading characters spreadsheets read as a formula; same guard as the server's audit CSV. */
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

const csvField = (value: CsvValue): string => {
  if (value == null) {
    return '';
  }
  // Names and usernames are user-chosen, so a value like =HYPERLINK(...) would run when an
  // admin opens the export; prefixing a quote keeps it as text. Numbers are left alone.
  const text =
    typeof value === 'string' && FORMULA_PREFIX.test(value) ? `'${value}` : String(value);
  return CSV_SPECIAL.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** RFC 4180: comma-separated, CRLF-terminated rows, quoting only fields that need it and
 * neutralizing string cells that would otherwise be evaluated as spreadsheet formulas. */
export const toCsv = (rows: ReadonlyArray<ReadonlyArray<CsvValue>>): string =>
  rows.map((row) => row.map(csvField).join(',') + '\r\n').join('');
