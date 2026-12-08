import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENT_CONFIG } from '../../src/config/event';
import {
  getEventLifecycle,
  getScheduledProgrammeIndicator,
} from '../../src/lib/time';

test('getEventLifecycle computes upcoming, event-day, and past accurately in IST (+05:30)', () => {
  // 2026-12-11 23:59 IST = 2026-12-11T18:29:00Z
  assert.equal(
    getEventLifecycle('2026-12-12', new Date('2026-12-11T18:29:00Z')),
    'upcoming',
  );

  // 2026-12-12 00:01 IST = 2026-12-11T18:31:00Z
  assert.equal(
    getEventLifecycle('2026-12-12', new Date('2026-12-11T18:31:00Z')),
    'event-day',
  );

  // 2026-12-12 23:59 IST = 2026-12-12T18:29:00Z
  assert.equal(
    getEventLifecycle('2026-12-12', new Date('2026-12-12T18:29:00Z')),
    'event-day',
  );

  // 2026-12-13 00:01 IST = 2026-12-12T18:31:00Z
  assert.equal(
    getEventLifecycle('2026-12-12', new Date('2026-12-12T18:31:00Z')),
    'past',
  );
});

test('getScheduledProgrammeIndicator returns null off event-day and groups both 11:00 AM women races', () => {
  // Before event day
  assert.equal(
    getScheduledProgrammeIndicator(
      EVENT_CONFIG.date,
      EVENT_CONFIG.programme,
      new Date('2026-12-07T06:00:00Z'),
    ),
    null,
  );

  // Event day 09:30 IST (04:00 UTC): before first item
  const beforeStart = getScheduledProgrammeIndicator(
    EVENT_CONFIG.date,
    EVENT_CONFIG.programme,
    new Date('2026-12-12T04:00:00Z'),
  );
  assert.equal(beforeStart?.currentSlotTimeIST, null);
  assert.equal(beforeStart?.nextSlotTimeIST, '10:00');
  assert.deepEqual(beforeStart?.nextLabels, ['Arrival of Guests']);

  // Event day 11:15 IST (05:45 UTC): during dual 11:00 AM women's races
  const duringEleven = getScheduledProgrammeIndicator(
    EVENT_CONFIG.date,
    EVENT_CONFIG.programme,
    new Date('2026-12-12T05:45:00Z'),
  );
  assert.equal(duringEleven?.currentSlotTimeIST, '11:00');
  assert.deepEqual(duringEleven?.currentLabels, [
    'Mini Marathon for Women (18 yrs – below 40 yrs)',
    'Mini Marathon for Women (above 40 yrs)',
  ]);
  assert.equal(duringEleven?.nextSlotTimeIST, '12:15');
  assert.deepEqual(duringEleven?.nextLabels, ['Male Mini-Marathon (Open)']);

  // Event day 15:10 IST (09:40 UTC): during Vote of Thanks (last scheduled item)
  const atClosing = getScheduledProgrammeIndicator(
    EVENT_CONFIG.date,
    EVENT_CONFIG.programme,
    new Date('2026-12-12T09:40:00Z'),
  );
  assert.equal(atClosing?.currentSlotTimeIST, '15:00');
  assert.deepEqual(atClosing?.currentLabels, ['Vote of Thanks']);
  assert.equal(atClosing?.nextSlotTimeIST, null);
});
