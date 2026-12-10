import { describe, expect, it } from 'vitest';
import { interpret, hasAnyPreference, timingToTimeOfDay } from '@/lib/interpret';

describe('interpret — detects what is explicitly said', () => {
  it('reads a rich description', () => {
    const p = interpret(
      'A foodie morning in the markets for four people, relaxed pace, one of us is vegetarian and my mother uses a wheelchair. We would love to see Colaba.'
    );
    expect(p.themeIds).toEqual(expect.arrayContaining(['street-food', 'markets']));
    expect(p.timing).toBe('Morning');
    expect(p.travellers).toBe(4);
    expect(p.pace).toBe('Relaxed');
    expect(p.dietary).toContain('Vegetarian');
    expect(p.accessibility).toContain('Wheelchair access');
    expect(p.neighbourhoods).toEqual(['Colaba']);
  });

  it('adds adults and children when both are stated', () => {
    expect(interpret('2 adults and 3 kids').travellers).toBe(5);
    expect(interpret('two adults and one child').travellers).toBe(3);
  });

  it('understands unambiguous phrasing for counts', () => {
    expect(interpret('just me, travelling solo').travellers).toBe(1);
    expect(interpret('the two of us want sunsets').travellers).toBe(2);
    expect(interpret('me and my wife love heritage').travellers).toBe(2);
  });

  it('detects duration, timing and neighbourhoods', () => {
    const p = interpret('a half-day photo walk in Bandra at sunset');
    expect(p.duration).toBe('Half a day');
    expect(p.timing).toBe('Evening');
    expect(p.neighbourhoods).toEqual(['Bandra']);
    expect(p.activities).toContain('Photography');
    expect(interpret('about 3 hours').duration).toBe('3 hours');
  });

  it('prefers the more specific timing phrase', () => {
    expect(interpret('early morning heritage walk').timing).toBe('Early morning');
    expect(interpret('a late morning start').timing).toBe('Morning');
    expect(interpret('kebabs late at night').timing).toBe('Late night');
  });
});

describe('interpret — never invents preferences', () => {
  it('does not match fragments inside words', () => {
    const p = interpret('Somewhere comfortable to start, nothing too great, during the season');
    expect(p.themeIds).toEqual([]);
    expect(p.neighbourhoods).toEqual([]); // "comfortable" ≠ Fort
    expect(p.activities).toEqual([]);
  });

  it('does not treat "non-veg" as vegetarian', () => {
    const p = interpret('we are all non-veg and love kebabs');
    expect(p.dietary).toContain('Non-vegetarian');
    expect(p.dietary).not.toContain('Vegetarian');
  });

  it('respects negation', () => {
    const p = interpret('no nightlife please, and we are not into shopping');
    expect(p.themeIds).not.toContain('nightlife');
    expect(p.themeIds).not.toContain('markets');
  });

  it('never infers a headcount from vague words', () => {
    expect(interpret('a birthday celebration with family').travellers).toBeNull();
    expect(interpret('a romantic couple trip').travellers).toBeNull();
    expect(interpret('a romantic couple trip').party).toBe('Couple');
    expect(interpret('our party wants food').travellers).toBeNull();
  });

  it('does not assume dietary or accessibility needs', () => {
    const p = interpret('we walk a lot and eat everything, love seafood');
    expect(p.dietary).toEqual([]);
    expect(p.accessibility).toEqual([]);
  });

  it('does not produce dates or clock times', () => {
    const p = interpret('next Tuesday at 7pm');
    expect(p.timing).toBe('');
    expect(p.duration).toBe('');
  });

  it('returns nothing for empty text', () => {
    expect(hasAnyPreference(interpret(''))).toBe(false);
    expect(hasAnyPreference(interpret('hello there'))).toBe(false);
  });
});

describe('timingToTimeOfDay', () => {
  it('maps to builder values', () => {
    expect(timingToTimeOfDay('Early morning')).toBe('morning');
    expect(timingToTimeOfDay('Late night')).toBe('night');
    expect(timingToTimeOfDay('')).toBe('');
  });

  it('does not read a subset ("one of us is vegan") as the group size', () => {
    expect(interpret('one of us is vegan').travellers).toBeNull();
    expect(interpret('two of us are vegetarian').travellers).toBeNull();
    expect(interpret('there are four of us').travellers).toBe(4);
    expect(interpret('four of us, one of us uses a wheelchair').travellers).toBe(4);
  });

  it('uses the new duration and party labels', () => {
    expect(interpret('a full day please').duration).toBe('A full day');
    expect(interpret('a couple of days in the city').duration).toBe('Multiple days');
    expect(interpret('travelling with our kids').party).toBe('With kids');
    expect(interpret('a work offsite with colleagues').party).toBe('Group');
  });
});
