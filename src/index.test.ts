import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { assign, assignMap } from './index.js';

describe('assign', () => {
  it('creates a valid circular chain', () => {
    const result = assign({ participants: ['A', 'B', 'C', 'D'] });
    assert.equal(result.length, 4);

    // Every participant appears exactly once as giver and once as receiver
    const givers = new Set(result.map((a) => a.giver));
    const receivers = new Set(result.map((a) => a.receiver));
    assert.equal(givers.size, 4);
    assert.equal(receivers.size, 4);

    // No self-assignments
    for (const a of result) {
      assert.notEqual(a.giver, a.receiver);
    }

    // Forms a single cycle
    const map = new Map(result.map((a) => [a.giver, a.receiver]));
    let current = result[0].giver;
    const visited = new Set<string>();
    for (let i = 0; i < 4; i++) {
      assert.ok(!visited.has(current));
      visited.add(current);
      current = map.get(current)!;
    }
    assert.equal(current, result[0].giver); // back to start
  });

  it('throws with fewer than 2 participants', () => {
    assert.throws(() => assign({ participants: ['A'] }), /at least 2/);
    assert.throws(() => assign({ participants: [] }), /at least 2/);
  });

  it('works with 2 participants', () => {
    const result = assign({ participants: ['A', 'B'] });
    assert.equal(result.length, 2);
    assert.notEqual(result[0].giver, result[0].receiver);
  });

  it('respects exclusions', () => {
    // With 4 people and one exclusion, should always find a valid arrangement
    for (let i = 0; i < 50; i++) {
      const result = assign({
        participants: ['A', 'B', 'C', 'D'],
        exclusions: [['A', 'B']],
      });
      const aAssignment = result.find((a) => a.giver === 'A');
      assert.ok(aAssignment, 'A should be a giver');
      assert.notEqual(aAssignment!.receiver, 'B');
    }
  });

  it('throws when exclusions are impossible', () => {
    // A can't give to B, B can't give to A — with only 2 people, impossible
    assert.throws(
      () =>
        assign({
          participants: ['A', 'B'],
          exclusions: [['A', 'B']],
          maxAttempts: 100,
        }),
      /Could not find valid assignment/
    );
  });

  it('handles large groups', () => {
    const names = Array.from({ length: 100 }, (_, i) => `Person${i}`);
    const result = assign({ participants: names });
    assert.equal(result.length, 100);

    const givers = new Set(result.map((a) => a.giver));
    assert.equal(givers.size, 100);
  });
});

describe('assignMap', () => {
  it('returns a Map from giver to receiver', () => {
    const map = assignMap({ participants: ['A', 'B', 'C'] });
    assert.ok(map instanceof Map);
    assert.equal(map.size, 3);
    assert.ok(map.has('A'));
    assert.ok(map.has('B'));
    assert.ok(map.has('C'));
    // No self-assignments
    for (const [giver, receiver] of map) {
      assert.notEqual(giver, receiver);
    }
  });
});
