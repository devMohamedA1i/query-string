import { describe, expect, it } from 'vitest';
import { coerceQuery, parseQuery, stringifyQuery } from '../src/index';

describe('stringifyQuery', () => {
  it('encodes scalars and repeats arrays', () => {
    expect(stringifyQuery({ q: 'a b', page: 2, tag: ['x', 'y'] })).toBe('q=a%20b&page=2&tag=x&tag=y');
  });

  it('supports comma, bracket, and nested modes', () => {
    expect(stringifyQuery({ tag: ['x', 'y'] }, { arrayMode: 'comma' })).toBe('tag=x%2Cy');
    expect(stringifyQuery({ tag: ['x'] }, { arrayMode: 'bracket' })).toBe('tag%5B%5D=x');
    expect(stringifyQuery({ filter: { status: 'open' } })).toBe('filter%5Bstatus%5D=open');
  });
});

describe('parse + coerce', () => {
  it('round-trips repeated keys', () => {
    expect(parseQuery('tag=x&tag=y&page=2')).toEqual({ tag: ['x', 'y'], page: '2' });
  });

  it('coerces typed fields', () => {
    const out = coerceQuery('page=3&debug=true&q=hi', { page: 'number', debug: 'boolean', q: 'string' });
    expect(out).toEqual({ page: 3, debug: true, q: 'hi' });
  });
});
