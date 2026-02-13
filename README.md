# circular-assign

Generate circular assignments for Secret Santa, gift exchanges, bracelet swaps, and similar use cases. Each participant gives to exactly one person and receives from exactly one different person. Supports exclusion constraints.

## Install

```bash
npm install circular-assign
```

## Usage

```ts
import { assign, assignMap } from 'circular-assign';

// Simple usage
const assignments = assign({
  participants: ['Alice', 'Bob', 'Charlie', 'Dave'],
});
// [
//   { giver: 'Dave', receiver: 'Alice' },
//   { giver: 'Alice', receiver: 'Charlie' },
//   { giver: 'Charlie', receiver: 'Bob' },
//   { giver: 'Bob', receiver: 'Dave' },
// ]

// With exclusions (Alice should NOT give to Bob)
const assignments = assign({
  participants: ['Alice', 'Bob', 'Charlie', 'Dave'],
  exclusions: [['Alice', 'Bob']],
});

// As a Map (giver → receiver)
const map = assignMap({
  participants: ['Alice', 'Bob', 'Charlie', 'Dave'],
});
console.log(map.get('Alice')); // → 'Charlie'
```

## API

### `assign(options)`

Returns an array of `{ giver, receiver }` pairs forming a single Hamiltonian cycle.

**Options:**

| Option | Type | Default | Description |
|---|---|---|---|
| `participants` | `T[]` | *required* | List of participants (minimum 2) |
| `exclusions` | `[T, T][]` | `[]` | Pairs `[giver, receiver]` that should not be matched |
| `maxAttempts` | `number` | `1000` | Max shuffle attempts before giving up |

**Guarantees:**
- Every participant gives to exactly one person
- Every participant receives from exactly one person
- No self-assignments
- All assignments form a single cycle (no isolated sub-groups)
- All exclusion constraints are respected

**Throws** if fewer than 2 participants or if constraints can't be satisfied.

### `assignMap(options)`

Same as `assign()` but returns a `Map<T, T>` from giver → receiver.

## How it works

The algorithm creates a random [Hamiltonian cycle](https://en.wikipedia.org/wiki/Hamiltonian_path) through all participants using Fisher-Yates shuffle. With exclusion constraints, it retries until a valid arrangement is found. For most practical group sizes and constraint sets, this converges quickly.

## License

MIT
