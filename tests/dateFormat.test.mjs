import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseUtcDate,
  getTripMinutes,
  formatMinutes,
  formatDuration,
  formatTimeAgo,
} from '../lib/dateFormat.js';

describe('Date and Duration Formatting Helpers', () => {
  it('parses SQLite UTC timestamps into valid Date objects', () => {
    const parsedDate = parseUtcDate('2026-04-15 10:30:00');
    assert.ok(parsedDate instanceof Date);
    assert.equal(parsedDate.toISOString(), '2026-04-15T10:30:00.000Z');
  });

  it('returns null when parseUtcDate receives empty input', () => {
    assert.equal(parseUtcDate(null), null);
    assert.equal(parseUtcDate(''), null);
  });

  it('calculates trip duration in minutes accurately', () => {
    const minutes = getTripMinutes('2026-04-15 08:00:00', '2026-04-15 09:45:00');
    assert.equal(minutes, 105);
  });

  it('enforces a minimum of 1 minute for very short trips', () => {
    const minutes = getTripMinutes('2026-04-15 08:00:00', '2026-04-15 08:00:10');
    assert.equal(minutes, 1);
  });

  it('formats minutes under and over an hour cleanly', () => {
    assert.equal(formatMinutes(42), '42 min');
    assert.equal(formatMinutes(125), '2 h 5 min');
  });

  it('returns a dash from formatDuration when start or end time is missing', () => {
    assert.equal(formatDuration(null, '2026-04-15 09:00:00'), '-');
    assert.equal(formatDuration('2026-04-15 08:00:00', null), '-');
    assert.equal(
      formatDuration('2026-04-15 08:00:00', '2026-04-15 09:30:00'),
      '1 h 30 min'
    );
  });

  it('formats relative time strings for formatTimeAgo', () => {
    const nowUtcString = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const fiveMinutesAgoUtc = new Date(Date.now() - 5 * 60 * 1000)
      .toISOString()
      .replace('T', ' ')
      .slice(0, 19);

    assert.equal(formatTimeAgo(null), 'Just now');
    assert.equal(formatTimeAgo(nowUtcString), 'Just now');
    assert.equal(formatTimeAgo(fiveMinutesAgoUtc), '5 min ago');
  });
});
