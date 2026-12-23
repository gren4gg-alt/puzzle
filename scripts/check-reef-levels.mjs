import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';

// Run the actual rules shipped in the standalone game.
const html = readFileSync(new URL('../games/water-sort-puzzle.html', import.meta.url), 'utf8');
const rules = html.slice(html.indexOf('const levels=['), html.indexOf('const colors=['));
const { levels, solve, pour, solved } = vm.runInNewContext(
  rules + '\n({ levels, solve, pour, solved })', {}, { timeout: 1000 }
);
assert.equal(levels.length, 40);
assert.equal(new Set(levels.map(row => row.join('|'))).size, levels.length);
assert.equal(pour(['0011', '2222'], 0, 1), null);
assert.equal(pour(['0011', '22'], 0, 1), null);
assert.equal(pour(['0011', '1'], 0, 0), null);
assert.equal(pour(['0011', '111'], 0, 1).join('|'), '001|1111');
assert.equal(pour(['0011', ''], 0, 1).join('|'), '00|11');
for (const [i, initial] of levels.entries()) {
  const label = 'Level ' + (i + 1);
  const inventory = board => board.join('').split('').sort().join('');
  const colors = inventory(initial);
  assert(!solved(initial), label);
  for (const color of new Set(colors)) {
    assert.equal(colors.split(color).length - 1, 4, label);
  }
  let board = initial;
  const path = solve(initial);
  assert(path?.length, label + ' has no solution');
  for (const [from, to] of path) {
    board = pour(board, from, to);
    assert(board && board.every(b => b.length <= 4), label);
    assert.equal(inventory(board), colors, label);
  }
  assert(solved(board), label);
}
console.log('PASS: all 40 Reef Sort boards are solvable with the built-in hints.');
