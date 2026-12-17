# sdk-query-string

Strict nested query-string serializer/parser with repeat/comma/bracket/index array modes and typed coercion. A TypeScript package for TypeScript SDK primitives, auth, telemetry, and developer tooling that runs locally, with a test suite designed to pass completely offline.

## Problem

Query strings nest and repeat in incompatible dialects. This kit serializes nested objects and all four array conventions, parses reversibly, and coerces fields to typed values.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { stringifyQuery } from './src/index';
stringifyQuery({ q: 'a b', tag: ['x', 'y'] });
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Encoding uses `encodeURIComponent`; nested objects become `key[sub]`, arrays follow the selected mode, and nullish handling is configurable. Parsing collapses repeats into arrays; `coerceQuery` converts per a type spec.

## Usage

```ts
import { parseQuery, coerceQuery } from './src/index';
coerceQuery('page=2', { page: 'number' });
```

## License

Apache-2.0. See [LICENSE](LICENSE).
