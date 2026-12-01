import assert from 'node:assert'
import { toCoords, diagonal, antidiagonal, area, row, col, neighbors, line, ray, ring, radius, spiral } from './index.js'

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

// User Story 1: Bresenham line rasterization

const edges = [
  [[0, 0], [0, 4]],
  [[0, 4], [0, 0]],
  [[0, 0], [4, 0]],
  [[4, 0], [0, 0]],
  [[0, 0], [4, 4]],
  [[4, 4], [0, 0]],
  [[0, 4], [4, 0]],
  [[4, 0], [0, 4]],
  [[0, 0], [2, 4]],
  [[2, 4], [0, 0]],
  [[0, 0], [4, 2]],
  [[0, 4], [4, 2]],
  [[4, 1], [1, 4]],
  [[1, 3], [4, 0]]
]

edges.forEach(([s, e]) => {
  const cs = coords(line(arr, s, e))
  assert.deepEqual(cs[0], s)
  assert.deepEqual(cs[cs.length - 1], e)
  assert.equal(new Set(cs.map((c) => c.join(','))).size, cs.length)
  for (let i = 1; i < cs.length; i++) {
    assert.ok(Math.abs(cs[i][0] - cs[i - 1][0]) <= 1 && Math.abs(cs[i][1] - cs[i - 1][1]) <= 1)
  }
})

assert.deepEqual(
  coords(line(arr, [0, 0], [2, 4])),
  [[0, 0], [1, 1], [1, 2], [2, 3], [2, 4]]
)
assert.deepEqual(line(arr, [0, 0], [2, 4]).map(val), ['a', 'g', 'h', 'n', 'o'])
assert.deepEqual(line(arr, [2, 0], [2, 4]).map(val), ['k', 'l', 'm', 'n', 'o'])
assert.deepEqual(line(arr, [0, 2], [4, 2]).map(val), ['c', 'h', 'm', 'r', 'w'])
assert.deepEqual(line(arr, [0, 0], [4, 4]).map(val), ['a', 'g', 'm', 's', 'y'])
assert.deepEqual(line(arr, [0, 4], [4, 0]).map(val), ['e', 'i', 'm', 'q', 'u'])
assert.deepEqual(coords(line(arr, [0, 0], [4, 2])), [[0, 0], [1, 0], [2, 1], [3, 1], [4, 2]])
assert.deepEqual(coords(line(arr, [2, 4], [0, 0])), [[2, 4], [1, 3], [1, 2], [0, 1], [0, 0]])
assert.deepEqual(line(arr, [2, 2], [2, 2]), [{ row: 2, col: 2, val: 'm' }])
assert.deepEqual(line(arr, [1, 1], [1, 2])[0], { row: 1, col: 1, val: 'g' })

// User Story 2: unbounded directional ray

assert.deepEqual(coords(ray(arr, [2, 2], [0, 1])), [[2, 3], [2, 4]])
assert.deepEqual(ray(arr, [2, 2], [0, 1]).map(val), ['n', 'o'])
assert.ok(!coords(ray(arr, [2, 2], [0, 1])).some(([r, c]) => r === 2 && c === 2))
assert.deepEqual(ray(arr, [2, 3], [0, 1])[0], { row: 2, col: 4, val: 'o' })
assert.deepEqual(coords(ray(arr, [0, 0], [1, 1])), [[1, 1], [2, 2], [3, 3], [4, 4]])
assert.deepEqual(coords(ray(arr, [0, 0], [1, 2])), [[1, 2], [2, 4]])
assert.deepEqual(coords(ray(arr, [0, 0], [2, 1])), [[2, 1], [4, 2]])
assert.deepEqual(ray(arr, [0, 0], [-1, 0]), [])
assert.deepEqual(coords(ray(arr, [4, 4], [-1, -1])), [[3, 3], [2, 2], [1, 1], [0, 0]])
assert.deepEqual(coords(ray(arr, [2, 2], [-1, 0])), [[1, 2], [0, 2]])
assert.deepEqual(coords(ray(arr, [2, 2], [0, -1])), [[2, 1], [2, 0]])
assert.deepEqual(coords(ray(arr, [0, 0], [0, 1])), [[0, 1], [0, 2], [0, 3], [0, 4]])

// User Story 3: predicate-stopped ray

const isWall = (c) => c.val === '#'
const maze = [
  ['.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.'],
  ['.', '.', '.', '#', '.'],
  ['.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.']
]
assert.deepEqual(coords(ray(maze, [2, 0], [0, 1], { until: isWall })), [[2, 1], [2, 2]])
assert.deepEqual(ray(maze, [2, 0], [0, 1]), [[2, 1], [2, 2], [2, 3], [2, 4]].map(([r, c]) => ({ row: r, col: c, val: maze[r][c] })))
assert.deepEqual(coords(ray(maze, [0, 3], [1, 0], { until: isWall })), [[1, 3]])
assert.deepEqual(coords(ray(arr, [2, 0], [0, 1], { until: isWall })), [[2, 1], [2, 2], [2, 3], [2, 4]])

const earlyWall = [
  ['.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.'],
  ['.', '#', '.', '.', '.']
]
assert.deepEqual(ray(earlyWall, [2, 0], [0, 1], { until: isWall }), [])

const untilVisits = []
const falsyRow = [[0, false, '', null, undefined]]
const untilResult = ray(falsyRow, [0, 0], [0, 1], {
  until: (c) => {
    untilVisits.push(c.val)
    return false
  }
})
assert.deepEqual(untilVisits, [false, '', null, undefined])
assert.deepEqual(untilResult.map(val), [false, '', null, undefined])
assert.deepEqual(ray(falsyRow, [0, 0], [0, 1], { until: (c) => c.val === '' }).map(val), [false])

// Polish: zero vector, empty grids, and malformed input

assert.deepEqual(ray(arr, [2, 2], [0, 0]), [])
assert.deepEqual(ray(arr, [0, 0], [0, 0], { until: () => true }), [])
assert.deepEqual(line([], [0, 0], [1, 1]), [])
assert.deepEqual(line([[]], [0, 0], [0, 0]), [])
assert.deepEqual(ray([], [0, 0], [1, 1]), [])
assert.deepEqual(ray([[]], [0, 0], [1, 1]), [])
assert.deepEqual(line(null, [0, 0], [1, 1]), [])
assert.deepEqual(ray(null, [0, 0], [1, 1]), [])
assert.deepEqual(line(arr, [0, 0], [1.5, 2]), [])
assert.deepEqual(line(arr, [0], [0, 1]), [])
assert.deepEqual(line(arr, 'x', [0, 1]), [])
assert.deepEqual(line(arr, undefined, undefined), [])
assert.deepEqual(ray(arr, [1, 1], [1.5, 0]), [])
assert.deepEqual(ray(arr, [1, 1], [0]), [])
assert.deepEqual(ray(arr, [1, 1], null), [])
assert.deepEqual(ray(arr, [0.5, 1], [1, 0]), [])

// Polish: out-of-bounds clipping

assert.deepEqual(line(arr, [-3, -3], [-1, -1]), [])
assert.deepEqual(coords(line(arr, [-2, 0], [2, 0])), [[0, 0], [1, 0], [2, 0]])
assert.deepEqual(coords(line(arr, [2, -2], [2, 2])), [[2, 0], [2, 1], [2, 2]])
assert.deepEqual(line(arr, [3, 5], [3, 9]), [])
assert.deepEqual(ray(arr, [-1, 0], [1, 0]), [])
assert.deepEqual(ray(arr, [0, 5], [0, -1]), [])

// Polish: jagged grids

assert.deepEqual(coords(line(jagged, [0, 0], [2, 2])), [[0, 0]])
assert.deepEqual(coords(line(jagged, [0, 0], [2, 1])), [[0, 0], [1, 0], [2, 1]])
assert.deepEqual(coords(ray(jagged, [0, 0], [1, 0])), [[1, 0], [2, 0]])
assert.deepEqual(ray(jagged, [0, 2], [1, 0]), [])
assert.deepEqual(ray(jagged, [2, 1], [0, 1]), [])

// Polish: falsy values and immutability

assert.deepEqual(
  line(falsyRow, [0, 0], [0, 4]).map(val),
  [0, false, '', null, undefined]
)
assert.deepEqual(ray(falsyRow, [0, 0], [0, 1]).map(val), [false, '', null, undefined])

const mazeSnapshot = JSON.stringify(maze)
line(maze, [0, 0], [4, 4])
ray(maze, [0, 0], [1, 1], { until: isWall })
assert.equal(JSON.stringify(maze), mazeSnapshot)

const arrSnapshot = JSON.stringify(arr)
line(arr, [0, 0], [4, 4])
ray(arr, [2, 2], [0, 1])
assert.equal(JSON.stringify(arr), arrSnapshot)

// Polish: path-proportional performance on large grids

assert.equal(line(big, [0, 0], [999, 0]).length, 1000)
assert.equal(ray(big, [0, 0], [0, 1]).length, 999)
assert.equal(line(big, [0, 0], [999, 999]).length, 1000)

const lineStart = Date.now()
for (let i = 0; i < 1000; i++) {
  line(big, [0, 0], [999, 999])
}
const lineElapsed = Date.now() - lineStart
assert.ok(lineElapsed < 500, `1000 line queries on a 1000x1000 grid took ${lineElapsed}ms`)

const rayStart = Date.now()
for (let i = 0; i < 1000; i++) {
  ray(big, [500, 500], [1, 1])
}
const rayElapsed = Date.now() - rayStart
assert.ok(rayElapsed < 500, `1000 ray queries on a 1000x1000 grid took ${rayElapsed}ms`)

// User Story 1: filled proximity radius across distance metrics

const metrics = ['chebyshev', 'manhattan', 'euclidean']

const assertRowMajor = (cells) => {
  for (let i = 1; i < cells.length; i++) {
    const prev = cells[i - 1]
    const current = cells[i]
    assert.ok(
      prev.row < current.row || (prev.row === current.row && prev.col < current.col),
      `cells are not in ascending row-major order at index ${i}`
    )
  }
}

assert.deepEqual(
  coords(radius(arr, 2, 2, 1)),
  [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [3, 3]]
)
assert.equal(radius(arr, 2, 2, 1).length, 9)
assert.deepEqual(radius(arr, 2, 2, 1).map(val), ['g', 'h', 'i', 'l', 'm', 'n', 'q', 'r', 's'])
assert.deepEqual(radius(arr, 2, 2, 1, { metric: 'chebyshev' }), radius(arr, 2, 2, 1))

assert.deepEqual(coords(radius(arr, 2, 2, 2, { metric: 'manhattan' })), [
  [0, 2],
  [1, 1], [1, 2], [1, 3],
  [2, 0], [2, 1], [2, 2], [2, 3], [2, 4],
  [3, 1], [3, 2], [3, 3],
  [4, 2]
])
assert.equal(radius(arr, 2, 2, 2, { metric: 'manhattan' }).length, 13)

assert.deepEqual(coords(radius(arr, 2, 2, 2, { metric: 'euclidean' })), [
  [0, 2],
  [1, 1], [1, 2], [1, 3],
  [2, 0], [2, 1], [2, 2], [2, 3], [2, 4],
  [3, 1], [3, 2], [3, 3],
  [4, 2]
])
assert.equal(radius(arr, 2, 2, 2, { metric: 'euclidean' }).length, 13)
assert.deepEqual(
  coords(radius(arr, 2, 2, 1, { metric: 'euclidean' })),
  [[1, 2], [2, 1], [2, 2], [2, 3], [3, 2]]
)
assert.deepEqual(
  coords(radius(arr, 2, 2, 1.5, { metric: 'euclidean' })),
  [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [3, 3]]
)

assert.deepEqual(radius(arr, 2, 2, 0), [{ row: 2, col: 2, val: 'm' }])
assert.deepEqual(radius(arr, 2, 2, 0, { metric: 'manhattan' }), [{ row: 2, col: 2, val: 'm' }])
assert.deepEqual(radius(arr, 2, 2, 0, { metric: 'euclidean' }), [{ row: 2, col: 2, val: 'm' }])

metrics.forEach((metric) => {
  assertRowMajor(radius(arr, 2, 2, 2, { metric }))
})

// User Story 2: exact concentric distance rings

assert.deepEqual(ring(arr, 2, 2, 0), [{ row: 2, col: 2, val: 'm' }])
assert.deepEqual(ring(arr, 2, 2, 0, { metric: 'euclidean' }), [{ row: 2, col: 2, val: 'm' }])

assert.deepEqual(coords(ring(arr, 2, 2, 1)), [
  [1, 1], [1, 2], [1, 3], [2, 1], [2, 3], [3, 1], [3, 2], [3, 3]
])
assert.equal(ring(arr, 2, 2, 1).length, 8)
assert.deepEqual(ring(arr, 2, 2, 1).map(val), ['g', 'h', 'i', 'l', 'n', 'q', 'r', 's'])
assert.ok(!coords(ring(arr, 2, 2, 1)).some(([r, c]) => r === 2 && c === 2))
assert.deepEqual(coords(ring(arr, 2, 2, 2)), coords(ring(arr, 2, 2, 2, { metric: 'chebyshev' })))
assert.equal(ring(arr, 2, 2, 2).length, 16)

assert.deepEqual(coords(ring(arr, 2, 2, 2, { metric: 'manhattan' })), [
  [0, 2], [1, 1], [1, 3], [2, 0], [2, 4], [3, 1], [3, 3], [4, 2]
])
assert.deepEqual(ring(arr, 2, 2, 2, { metric: 'manhattan' }).map(val), ['c', 'g', 'i', 'k', 'o', 'q', 's', 'w'])

assert.deepEqual(
  coords(ring(arr, 2, 2, 1, { metric: 'euclidean' })),
  [[1, 2], [2, 1], [2, 3], [3, 2]]
)
assert.deepEqual(coords(ring(arr, 2, 2, 2, { metric: 'euclidean' })), [
  [0, 2], [1, 1], [1, 3], [2, 0], [2, 4], [3, 1], [3, 3], [4, 2]
])

const sortedCoords = (cells) => cells.slice().sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]))

metrics.forEach((metric) => {
  const shells = []
  for (let d = 0; d <= 2; d++) {
    const shell = ring(arr, 2, 2, d, { metric })
    assertRowMajor(shell)
    shells.push(...coords(shell))
  }

  const filled = coords(radius(arr, 2, 2, 2, { metric }))
  assert.deepEqual(sortedCoords(shells), sortedCoords(filled))
  assert.equal(new Set(shells.map((c) => c.join(','))).size, shells.length)
})

// User Story 3: boundary clipping, degenerate input, jagged grids, falsy values

assert.deepEqual(coords(radius(arr, 0, 0, 2)), [
  [0, 0], [0, 1], [0, 2],
  [1, 0], [1, 1], [1, 2],
  [2, 0], [2, 1], [2, 2]
])
assert.deepEqual(coords(ring(arr, 0, 0, 2)), [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2]])
assert.deepEqual(coords(ring(arr, 0, 2, 1)), [[0, 1], [0, 3], [1, 1], [1, 2], [1, 3]])
assert.deepEqual(coords(radius(arr, 4, 4, 1)), [[3, 3], [3, 4], [4, 3], [4, 4]])

assert.deepEqual(radius(arr, 2, 2, -1), [])
assert.deepEqual(radius(arr, 2, 2, NaN), [])
assert.deepEqual(radius(arr, 2, 2, Infinity), [])
assert.deepEqual(radius(arr, 2, 2, '1'), [])
assert.deepEqual(radius(arr, 2, 2, undefined), [])
assert.deepEqual(ring(arr, 2, 2, -1), [])
assert.deepEqual(ring(arr, 2, 2, NaN), [])
assert.deepEqual(ring(arr, 2, 2, Infinity), [])
assert.deepEqual(ring(arr, 2, 2, 1.5), [])
assert.deepEqual(ring(arr, 2, 2, '1'), [])
assert.deepEqual(radius(arr, 2, 2, 1, { metric: 'invalid' }), [])
assert.deepEqual(ring(arr, 2, 2, 1, { metric: 'invalid' }), [])
assert.deepEqual(radius([], 0, 0, 1), [])
assert.deepEqual(radius([[]], 0, 0, 1), [])
assert.deepEqual(ring([], 0, 0, 1), [])
assert.deepEqual(ring([[]], 0, 0, 1), [])
assert.deepEqual(radius(arr, 5, 0, 1), [])
assert.deepEqual(radius(arr, -1, 0, 1), [])
assert.deepEqual(radius(arr, 0, 5, 1), [])
assert.deepEqual(radius(arr, 1.5, 2, 1), [])
assert.deepEqual(ring(arr, 99, 99, 1), [])
assert.deepEqual(ring(arr, 2, 0.5, 1), [])
assert.deepEqual(radius(null, 0, 0, 1), [])
assert.deepEqual(ring(null, 0, 0, 1), [])
assert.deepEqual(radius(arr, 2, 2, 0, null), [{ row: 2, col: 2, val: 'm' }])
assert.deepEqual(ring(arr, 2, 2, 0, null), [{ row: 2, col: 2, val: 'm' }])
assert.deepEqual(coords(radius(arr, 2, 2, 1, null)), coords(radius(arr, 2, 2, 1)))

assert.deepEqual(coords(ring(jagged, 0, 1, 1)), [[0, 0], [0, 2], [1, 0]])
assert.deepEqual(coords(radius(jagged, 0, 1, 2)), [
  [0, 0], [0, 1], [0, 2], [1, 0], [2, 0], [2, 1]
])

const falsyGrid = [
  [0, false, ''],
  [null, 'origin', undefined]
]
assert.deepEqual(ring(falsyGrid, 1, 1, 1).map(val), [0, false, '', null, undefined])
assert.deepEqual(radius(falsyGrid, 1, 1, 0).map(val), ['origin'])
assert.equal(radius(falsyGrid, 1, 1, 1).length, 6)

const ringSnapshot = JSON.stringify(jagged)
radius(jagged, 0, 1, 2)
ring(jagged, 0, 1, 1)
assert.equal(JSON.stringify(jagged), ringSnapshot)

const radiusSnapshot = JSON.stringify(falsyGrid)
radius(falsyGrid, 1, 1, 1)
ring(falsyGrid, 1, 1, 1, { metric: 'euclidean' })
assert.equal(JSON.stringify(falsyGrid), radiusSnapshot)

// Polish: O(D^2) local-window performance on large grids

assert.equal(radius(big, 500, 500, 3).length, 49)
assert.equal(ring(big, 500, 500, 3).length, 24)
assert.deepEqual(coords(radius(big, 500, 500, 1))[0], [499, 499])
assert.deepEqual(coords(ring(big, 500, 500, 1))[0], [499, 499])

const radiusStart = Date.now()
for (let i = 0; i < 1000; i++) {
  radius(big, 500, 500, 3)
}
const radiusElapsed = Date.now() - radiusStart
assert.ok(radiusElapsed < 500, `1000 radius queries on a 1000x1000 grid took ${radiusElapsed}ms`)

const ringStart = Date.now()
for (let i = 0; i < 1000; i++) {
  ring(big, 500, 500, 3)
}
const ringElapsed = Date.now() - ringStart
assert.ok(ringElapsed < 500, `1000 ring queries on a 1000x1000 grid took ${ringElapsed}ms`)

// User Story 1: outward spiral from a focal origin

const spiralKey = (c) => `${c.row},${c.col}`
const spiralUnique = (cells) => new Set(cells.map(spiralKey)).size === cells.length
const spiralSorted = (cells) => cells.map(spiralKey).sort()

assert.deepEqual(
  coords(spiral(grid3)),
  [[1, 1], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0], [0, 0], [0, 1], [0, 2]]
)
assert.deepEqual(spiral(grid3).map(val), ['e', 'f', 'i', 'h', 'g', 'd', 'a', 'b', 'c'])
assert.deepEqual(spiral(grid3, {}), spiral(grid3))
assert.deepEqual(spiral(grid3, null), spiral(grid3))
assert.deepEqual(spiral(grid3)[0], { row: 1, col: 1, val: 'e' })
assert.deepEqual(
  coords(spiral(grid3, { direction: 'counterclockwise' })),
  [[1, 1], [1, 2], [0, 2], [0, 1], [0, 0], [1, 0], [2, 0], [2, 1], [2, 2]]
)
assert.deepEqual(
  spiral(grid3, { direction: 'counterclockwise' }).map(val),
  ['e', 'f', 'c', 'b', 'a', 'd', 'g', 'h', 'i']
)
assert.deepEqual(
  coords(spiral(grid3, { origin: [0, 0] })),
  [[0, 0], [0, 1], [1, 1], [1, 0], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0]]
)
assert.deepEqual(
  spiral(grid3, { origin: [0, 0] }).map(val),
  ['a', 'b', 'e', 'd', 'c', 'f', 'i', 'h', 'g']
)
assert.equal(spiralUnique(spiral(grid3, { origin: [0, 0] })), true)

// User Story 2: inward spiral from the perimeter

assert.deepEqual(
  coords(spiral(grid3, { mode: 'inward' })),
  [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0], [1, 1]]
)
assert.deepEqual(spiral(grid3, { mode: 'inward' }).map(val), ['a', 'b', 'c', 'f', 'i', 'h', 'g', 'd', 'e'])
assert.deepEqual(
  coords(spiral(grid3, { mode: 'inward', direction: 'counterclockwise' })),
  [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1], [1, 1]]
)
assert.deepEqual(
  spiral(grid3, { mode: 'inward', direction: 'counterclockwise' }).map(val),
  ['a', 'd', 'g', 'h', 'i', 'f', 'c', 'b', 'e']
)

const spiral2x4 = [
  [1, 2, 3, 4],
  [5, 6, 7, 8]
]

const spiral4x2 = [
  [1, 2],
  [3, 4],
  [5, 6],
  [7, 8]
]

assert.deepEqual(spiral(spiral2x4, { mode: 'inward' }).map(val), [1, 2, 3, 4, 8, 7, 6, 5])
assert.deepEqual(
  spiral(spiral2x4, { mode: 'inward', direction: 'counterclockwise' }).map(val),
  [1, 5, 6, 7, 8, 4, 3, 2]
)
assert.deepEqual(spiral(spiral4x2, { mode: 'inward' }).map(val), [1, 2, 4, 6, 8, 7, 5, 3])
assert.deepEqual(
  spiral(spiral4x2, { mode: 'inward', direction: 'counterclockwise' }).map(val),
  [1, 3, 5, 7, 8, 6, 4, 2]
)

const spiralModes = ['outward', 'inward']
const spiralDirections = ['clockwise', 'counterclockwise']

spiralModes.forEach((mode) => {
  spiralDirections.forEach((direction) => {
    const cells = spiral(spiral2x4, { mode, direction })
    assert.equal(cells.length, 8)
    assert.equal(spiralUnique(cells), true)
  })
})

assert.deepEqual(
  spiral(grid3, { mode: 'inward', origin: [0, 0] }),
  spiral(grid3, { mode: 'inward' })
)
assert.deepEqual(
  spiral(grid3, { mode: 'inward', origin: [99, 99] }),
  spiral(grid3, { mode: 'inward' })
)

// User Story 3: degenerate shapes, invalid options, and large grids

const spiralCellsOf = (grid) => grid.reduce((sum, currentRow) => {
  return sum + (Array.isArray(currentRow) ? currentRow.length : 0)
}, 0)

spiralModes.forEach((mode) => {
  spiralDirections.forEach((direction) => {
    assert.deepEqual(
      spiral([[7]], { mode, direction }),
      [{ row: 0, col: 0, val: 7 }]
    )
  })
})

const spiralStripRow = [['a', 'b', 'c', 'd', 'e']]
const spiralStripCol = [['a'], ['b'], ['c'], ['d'], ['e']]
const spiralFlat = [[1, 2], [3, 4]]
const spiralJagged = [[1, 2, 3], [4], [5, 6], []]

const spiralDegenerates = [spiralStripRow, spiralStripCol, spiralFlat, spiralJagged]

spiralDegenerates.forEach((grid) => {
  spiralModes.forEach((mode) => {
    spiralDirections.forEach((direction) => {
      const cells = spiral(grid, { mode, direction })
      assert.equal(cells.length, spiralCellsOf(grid))
      assert.equal(spiralUnique(cells), true)
      assert.deepEqual(
        spiralSorted(cells),
        toCoords(grid).map(([r, c]) => `${r},${c}`).sort()
      )
    })
  })
})

assert.deepEqual(spiral([]), [])
assert.deepEqual(spiral([[]]), [])
assert.deepEqual(spiral(null), [])
assert.deepEqual(spiral(undefined), [])
assert.deepEqual(spiral('nope'), [])
assert.deepEqual(spiral(grid3, { mode: 'sideways' }), [])
assert.deepEqual(spiral(grid3, { direction: 'diagonal' }), [])
assert.deepEqual(spiral(grid3, { origin: [3, 3] }), [])
assert.deepEqual(spiral(grid3, { origin: [1.5, 1] }), [])
assert.deepEqual(spiral(grid3, { origin: 'center' }), [])
assert.deepEqual(spiral(grid3, { origin: [1] }), [])
assert.equal(spiral(grid3, { mode: 'inward', origin: [9, 9] }).length, 9)

const spiralFalsy = [
  [0, false, ''],
  [null, 'origin', undefined]
]

assert.deepEqual(
  spiral(spiralFalsy, { mode: 'inward' }).map(val),
  [0, false, '', undefined, 'origin', null]
)
assert.equal(spiral(spiralFalsy, { origin: [0, 0] }).length, 6)

const spiralSnapshot = JSON.stringify(spiralJagged)
spiral(spiralJagged)
spiral(spiralJagged, { mode: 'inward', direction: 'counterclockwise' })
assert.equal(JSON.stringify(spiralJagged), spiralSnapshot)

const falsySnapshot = JSON.stringify(spiralFalsy)
spiral(spiralFalsy, { origin: [1, 1] })
spiral(spiralFalsy, { mode: 'inward' })
assert.equal(JSON.stringify(spiralFalsy), falsySnapshot)

// Polish: linear-time traversal on large grids and thin strips

const spiralBig = Array.from({ length: 200 }, (_, r) => {
  return Array.from({ length: 200 }, (_, c) => r * 200 + c)
})

assert.equal(spiral(spiralBig).length, 40000)
assert.equal(spiralUnique(spiral(spiralBig)), true)
assert.equal(spiral(spiralBig, { mode: 'inward' }).length, 40000)
assert.equal(spiralUnique(spiral(spiralBig, { mode: 'inward', direction: 'counterclockwise' })), true)

const spiralBigStart = Date.now()
spiral(spiralBig)
spiral(spiralBig, { mode: 'inward' })
const spiralBigElapsed = Date.now() - spiralBigStart
assert.ok(spiralBigElapsed < 500, `200x200 spirals took ${spiralBigElapsed}ms`)

const spiralStrip = [Array.from({ length: 1000 }, (_, c) => c)]
assert.equal(spiral(spiralStrip).length, 1000)
assert.equal(spiralUnique(spiral(spiralStrip)), true)

const spiralTower = Array.from({ length: 1000 }, (_, r) => [r])
assert.equal(spiral(spiralTower).length, 1000)
assert.equal(spiralUnique(spiral(spiralTower)), true)

const spiralStripStart = Date.now()
for (let i = 0; i < 100; i++) {
  spiral(spiralStrip)
  spiral(spiralTower)
}
const spiralStripElapsed = Date.now() - spiralStripStart
assert.ok(spiralStripElapsed < 500, `100 strip spirals took ${spiralStripElapsed}ms`)
