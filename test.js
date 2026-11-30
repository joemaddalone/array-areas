import assert from 'node:assert'
import { diagonal, antidiagonal, area, row, col, neighbors } from './index.js'

const val = c => c.val
const coords = (cells) => cells.map((c) => [c.row, c.col])

const arr = [
  ['a', 'b', 'c', 'd', 'e'],
  ['f', 'g', 'h', 'i', 'j'],
  ['k', 'l', 'm', 'n', 'o'],
  ['p', 'q', 'r', 's', 't'],
  ['u', 'v', 'w', 'x', 'y']
]

assert.deepEqual(diagonal(arr, 1, 0).map(val), ['f', 'l', 'r', 'x'])
assert.deepEqual(antidiagonal(arr, 2, 1).map(val), ['d', 'h', 'l', 'p'])
assert.deepEqual(area(arr, [2, 3], [1, 1]).flat().map(val), ['g', 'h', 'i', 'l', 'm', 'n'])
assert.deepEqual(row(arr, 1).map(val), ['f', 'g', 'h', 'i', 'j'])
assert.deepEqual(col(arr, 1).map(val), ['b', 'g', 'l', 'q', 'v'])

// User Story 1: 8-way Moore adjacency (default)

const grid3 = [
  ['a', 'b', 'c'],
  ['d', 'e', 'f'],
  ['g', 'h', 'i']
]

assert.deepEqual(
  coords(neighbors(grid3, 1, 1)),
  [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]]
)
assert.equal(neighbors(grid3, 1, 1).length, 8)
assert.deepEqual(
  coords(neighbors(grid3, 1, 1)),
  coords(neighbors(grid3, 1, 1, { diagonal: true, wrap: false }))
)
assert.deepEqual(coords(neighbors(grid3, 0, 0)), [[0, 1], [1, 0], [1, 1]])
assert.deepEqual(coords(neighbors(grid3, 0, 1)), [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2]])
assert.deepEqual(
  neighbors(grid3, 1, 1)[0],
  { row: 0, col: 0, val: 'a' }
)
assert.deepEqual(neighbors(grid3, 1, 1).map(val), ['a', 'b', 'c', 'd', 'f', 'g', 'h', 'i'])
assert.ok(!coords(neighbors(grid3, 1, 1)).some(([r, c]) => r === 1 && c === 1))

// User Story 2: 4-way Von Neumann orthogonal adjacency

assert.deepEqual(
  coords(neighbors(grid3, 1, 1, { diagonal: false })),
  [[0, 1], [1, 0], [1, 2], [2, 1]]
)
assert.deepEqual(coords(neighbors(grid3, 0, 0, { diagonal: false })), [[0, 1], [1, 0]])
assert.deepEqual(
  coords(neighbors(grid3, 1, 0, { diagonal: false })),
  [[0, 0], [1, 1], [2, 0]]
)
assert.deepEqual(neighbors(grid3, 1, 1, { diagonal: false }).map(val), ['b', 'd', 'f', 'h'])

// User Story 3: toroidal wrapping

assert.deepEqual(
  coords(neighbors(grid3, 0, 0, { wrap: true })),
  [[0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]]
)
assert.deepEqual(
  coords(neighbors(grid3, 0, 0, { diagonal: false, wrap: true })),
  [[0, 1], [0, 2], [1, 0], [2, 0]]
)
assert.deepEqual(
  coords(neighbors(grid3, 1, 1, { wrap: true })),
  coords(neighbors(grid3, 1, 1))
)
assert.deepEqual(
  coords(neighbors(grid3, 1, 1, { diagonal: false, wrap: true })),
  coords(neighbors(grid3, 1, 1, { diagonal: false }))
)

const grid1x1 = [['a']]
assert.deepEqual(neighbors(grid1x1, 0, 0), [])
assert.deepEqual(neighbors(grid1x1, 0, 0, { wrap: true }), [])
assert.deepEqual(neighbors(grid1x1, 0, 0, { diagonal: false, wrap: true }), [])

const grid1x2 = [['a', 'b']]
assert.deepEqual(coords(neighbors(grid1x2, 0, 0, { wrap: true })), [[0, 1]])
assert.deepEqual(coords(neighbors(grid1x2, 0, 1, { wrap: true })), [[0, 0]])
assert.deepEqual(coords(neighbors(grid1x2, 0, 0, { diagonal: false, wrap: true })), [[0, 1]])

const grid2x1 = [['a'], ['b']]
assert.deepEqual(coords(neighbors(grid2x1, 0, 0, { wrap: true })), [[1, 0]])
assert.deepEqual(coords(neighbors(grid2x1, 1, 0, { wrap: true })), [[0, 0]])
assert.deepEqual(coords(neighbors(grid2x1, 0, 0, { diagonal: false, wrap: true })), [[1, 0]])

const grid2x2 = [['a', 'b'], ['c', 'd']]
assert.deepEqual(coords(neighbors(grid2x2, 0, 0, { wrap: true })), [[0, 1], [1, 0], [1, 1]])
assert.deepEqual(coords(neighbors(grid2x2, 1, 1, { wrap: true })), [[0, 0], [0, 1], [1, 0]])
assert.deepEqual(
  coords(neighbors(grid2x2, 0, 0, { diagonal: false, wrap: true })),
  [[0, 1], [1, 0]]
)
assert.deepEqual(
  coords(neighbors(grid2x2, 1, 1, { diagonal: false, wrap: true })),
  [[0, 1], [1, 0]]
)

// Polish: degenerate grids and out-of-bounds targets

assert.deepEqual(neighbors([], 0, 0), [])
assert.deepEqual(neighbors([[]], 0, 0), [])
assert.deepEqual(neighbors([[]], 0, 0, { wrap: true }), [])
assert.deepEqual(neighbors(arr, -1, 0), [])
assert.deepEqual(neighbors(arr, 5, 0), [])
assert.deepEqual(neighbors(arr, 99, 99), [])
assert.deepEqual(neighbors(arr, 0.5, 0), [])
assert.deepEqual(neighbors(arr, 1, 0.5), [])
assert.deepEqual(neighbors(arr, 0, undefined), [])
assert.deepEqual(neighbors(arr, '1', '1'), [])
assert.deepEqual(neighbors(null, 0, 0), [])

// Polish: jagged grids

const jagged = [[1, 2, 3], [4], [5, 6]]
assert.deepEqual(coords(neighbors(jagged, 1, 0)), [[0, 0], [0, 1], [2, 0], [2, 1]])
assert.deepEqual(coords(neighbors(jagged, 0, 0)), [[0, 1], [1, 0]])

const jaggedHole = [[1, 2], [], [3, 4]]
assert.deepEqual(coords(neighbors(jaggedHole, 0, 0, { wrap: true })), [[0, 1], [2, 0], [2, 1]])

// Polish: falsy values are preserved verbatim

const falsy = [
  [0, false, ''],
  [null, 'origin', undefined]
]
assert.deepEqual(neighbors(falsy, 1, 1).map(val), [0, false, '', null, undefined])
assert.equal(neighbors(falsy, 1, 1).length, 5)

// Polish: input immutability

const snapshot = JSON.stringify(arr)
neighbors(arr, 1, 1)
neighbors(arr, 0, 0, { wrap: true })
neighbors(arr, 2, 2, { diagonal: false })
assert.equal(JSON.stringify(arr), snapshot)

// Polish: constant-time performance on large grids

const big = Array.from({ length: 1000 }, (_, r) => {
  return Array.from({ length: 1000 }, (_, c) => r * 1000 + c)
})
const bigNeighbors = neighbors(big, 500, 500)
assert.equal(bigNeighbors.length, 8)
assert.deepEqual(coords(bigNeighbors)[0], [499, 499])
assert.deepEqual(coords(bigNeighbors)[7], [501, 501])
assert.equal(bigNeighbors[0].val, 499499)

const start = Date.now()
for (let i = 0; i < 1000; i++) {
  neighbors(big, 500, 500)
}
const elapsed = Date.now() - start
assert.ok(elapsed < 500, `1000 neighbor queries on a 1000x1000 grid took ${elapsed}ms`)
