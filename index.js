/**
 * @param  {array} arr
 * @param  {number} row
 * @param  {number} col
 */
const cell = (arr, row, col) => ({ row, col, val: arr[row][col] })

// Relative offsets in ascending row-major order
const MOORE_OFFSETS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1]
]

const VON_NEUMANN_OFFSETS = [
  [-1, 0],
  [0, -1],
  [0, 1],
  [1, 0]
]

const wrapIndex = (index, length) => ((index % length) + length) % length

const isPair = (p) => Array.isArray(p) && p.length === 2 && Number.isInteger(p[0]) && Number.isInteger(p[1])

const inBounds = (arr, row, col) => {
  return row >= 0 && row < arr.length && Array.isArray(arr[row]) && col >= 0 && col < arr[row].length
}

const DISTANCE_METRICS = ['chebyshev', 'manhattan', 'euclidean']

const resolveMetric = (options) => {
  const metric = options && options.metric !== undefined ? options.metric : 'chebyshev'
  return DISTANCE_METRICS.includes(metric) ? metric : null
}

// Euclidean distances are squared so every comparison stays integer-safe
const metricDistance = (metric, dr, dc) => {
  if (metric === 'manhattan') return dr + dc
  if (metric === 'euclidean') return dr * dr + dc * dc
  return Math.max(dr, dc)
}

// Visit the clamped bounding window in ascending row-major order
const scanDistanceWindow = (arr, row, col, distance, visit) => {
  const span = Math.floor(distance)
  const lastRow = Math.min(arr.length - 1, row + span)

  for (let r = Math.max(0, row - span); r <= lastRow; r++) {
    const currentRow = arr[r]
    if (!Array.isArray(currentRow) || currentRow.length === 0) continue

    const lastCol = Math.min(currentRow.length - 1, col + span)
    for (let c = Math.max(0, col - span); c <= lastCol; c++) {
      visit(r, c, Math.abs(r - row), Math.abs(c - col))
    }
  }
}

export const toCoords = (arr) => {
  return arr.map((row, i) => row.map((cell, j) => [i, j])).flat()
}
/**
 * @param  {array} arr
 * @param  {number} row
 * @param  {number} col
 */
export const diagonal = (arr, row, col) => {
  return toCoords(arr)
    .filter((c) => row - c[0] === col - c[1])
    .map((dc) => cell(arr, dc[0], dc[1]))
}
/**
 * @param  {array} arr
 * @param  {number} row
 * @param  {number} col
 */
export const antidiagonal = (arr, row, col) => {
  return toCoords(arr)
    .filter((c) => {
      if (row === c[0] && col === c[1]) {
        return true
      }
      const cResult = col - c[1]
      const rResult = row - c[0]
      if (cResult < 0 || rResult < 0) {
        // one of them must be negative
        return Math.min(cResult, rResult) === Math.max(cResult, rResult) * -1
      } else {
        return false
      }
    })
    .map((dc) => cell(arr, dc[0], dc[1]))
}
/**
 * @param  {array} arr
 * @param  {number} col
 */
export const col = (arr, col) => {
  return toCoords(arr)
    .filter((c) => col === c[1])
    .map((dc) => cell(arr, dc[0], dc[1]))
}
/**
 * @param  {array} arr
 * @param  {number} row
 */
export const row = (arr, row) => {
  return toCoords(arr)
    .filter((r) => row === r[0])
    .map((dc) => cell(arr, dc[0], dc[1]))
}
/**
 * @param  {} arr
 * @param  {} cell1
 * @param  {} cell2
 */
export const area = (arr, cell1, cell2) => {
  const leftCell = cell1[1] <= cell2[1] ? cell1 : cell2
  const rightCell = cell1[1] <= cell2[1] ? cell2 : cell1
  const topCell = cell1[0] <= cell2[0] ? cell1 : cell2
  const bottomCell = cell1[0] <= cell2[0] ? cell2 : cell1

  const cols = Array.from({ length: rightCell[1] - leftCell[1] + 1 })
  const rows = Array.from({ length: bottomCell[0] - topCell[0] + 1 })

  return rows.map((_, row) => {
    return cols.map((_, col) => {
      const r = topCell[0] + row
      const c = leftCell[1] + col
      return cell(arr, r, c)
    })
  })
}
/**
 * @param  {array} arr
 * @param  {number} row
 * @param  {number} col
 * @param  {object} [options]
 * @param  {boolean} [options.diagonal=true]
 * @param  {boolean} [options.wrap=false]
 */
export const neighbors = (arr, row, col, options = {}) => {
  const { diagonal = true, wrap = false } = options

  if (!Array.isArray(arr) || arr.length === 0) return []
  if (!Number.isInteger(row) || !Number.isInteger(col)) return []
  if (row < 0 || row >= arr.length) return []
  if (!Array.isArray(arr[row]) || col < 0 || col >= arr[row].length) return []

  const offsets = diagonal === false ? VON_NEUMANN_OFFSETS : MOORE_OFFSETS

  if (wrap === true) {
    const seen = new Set()
    const result = []

    offsets.forEach(([dr, dc]) => {
      const nr = wrapIndex(row + dr, arr.length)
      const nextRow = arr[nr]
      if (!Array.isArray(nextRow) || nextRow.length === 0) return

      const nc = wrapIndex(col + dc, nextRow.length)
      if (nr === row && nc === col) return

      const key = `${nr},${nc}`
      if (seen.has(key)) return

      seen.add(key)
      result.push(cell(arr, nr, nc))
    })

    return result.sort((a, b) => (a.row - b.row) || (a.col - b.col))
  }

  return offsets
    .map(([dr, dc]) => [row + dr, col + dc])
    .filter(([nr, nc]) => {
      return nr >= 0 && nr < arr.length && Array.isArray(arr[nr]) && nc >= 0 && nc < arr[nr].length
    })
    .map(([nr, nc]) => cell(arr, nr, nc))
}
/**
 * Rasterize a straight line of cells between two coordinates using
 * integer-only Bresenham's line algorithm.
 * @param  {array} arr
 * @param  {number[]} start
 * @param  {number[]} end
 */
export const line = (arr, start, end) => {
  if (!Array.isArray(arr) || arr.length === 0) return []
  if (!isPair(start) || !isPair(end)) return []

  const [r1, c1] = start
  const [r2, c2] = end
  const dr = Math.abs(r2 - r1)
  const dc = Math.abs(c2 - c1)
  const sr = r1 < r2 ? 1 : -1
  const sc = c1 < c2 ? 1 : -1

  let err = dc - dr
  let r = r1
  let c = c1
  const result = []

  while (true) {
    if (inBounds(arr, r, c)) result.push(cell(arr, r, c))
    if (r === r2 && c === c2) break

    const e2 = 2 * err
    if (e2 > -dr) {
      err -= dr
      c += sc
    }
    if (e2 <= dc) {
      err += dc
      r += sr
    }
  }

  return result
}
/**
 * Step away from a coordinate along a direction vector until the path leaves
 * the array or the optional stopping predicate matches.
 * @param  {array} arr
 * @param  {number[]} origin
 * @param  {number[]} direction
 * @param  {object} [options]
 * @param  {function} [options.until]
 */
export const ray = (arr, origin, direction, options = {}) => {
  if (!Array.isArray(arr) || arr.length === 0) return []
  if (!isPair(origin) || !isPair(direction)) return []

  const [row, col] = origin
  const [dRow, dCol] = direction

  if (!inBounds(arr, row, col)) return []
  if (dRow === 0 && dCol === 0) return []

  const until = options && typeof options.until === 'function' ? options.until : null
  const result = []
  let r = row + dRow
  let c = col + dCol

  while (inBounds(arr, r, c)) {
    const current = cell(arr, r, c)
    if (until && until(current)) break

    result.push(current)
    r += dRow
    c += dCol
  }

  return result
}
/**
 * Select a single concentric ring of cells exactly `distance` away from a
 * coordinate under a square, diamond, or circular distance metric.
 * @param  {array} arr
 * @param  {number} row
 * @param  {number} col
 * @param  {number} distance
 * @param  {object} [options]
 * @param  {string} [options.metric='chebyshev']
 */
export const ring = (arr, row, col, distance, options = {}) => {
  if (!Array.isArray(arr) || arr.length === 0) return []
  if (!Number.isInteger(row) || !Number.isInteger(col) || !inBounds(arr, row, col)) return []
  if (!Number.isInteger(distance) || distance < 0) return []

  const metric = resolveMetric(options)
  if (metric === null) return []
  if (distance === 0) return [cell(arr, row, col)]

  const inner = distance - 1
  const innerLimit = metric === 'euclidean' ? inner * inner : inner
  const outerLimit = metric === 'euclidean' ? distance * distance : distance
  const result = []

  scanDistanceWindow(arr, row, col, distance, (r, c, dr, dc) => {
    const d = metricDistance(metric, dr, dc)
    if (d > innerLimit && d <= outerLimit) result.push(cell(arr, r, c))
  })

  return result
}
/**
 * Select every in-bounds cell within `maxDistance` of a coordinate under a
 * square, diamond, or circular distance metric.
 * @param  {array} arr
 * @param  {number} row
 * @param  {number} col
 * @param  {number} maxDistance
 * @param  {object} [options]
 * @param  {string} [options.metric='chebyshev']
 */
export const radius = (arr, row, col, maxDistance, options = {}) => {
  if (!Array.isArray(arr) || arr.length === 0) return []
  if (!Number.isInteger(row) || !Number.isInteger(col) || !inBounds(arr, row, col)) return []
  if (typeof maxDistance !== 'number' || !Number.isFinite(maxDistance) || maxDistance < 0) return []

  const metric = resolveMetric(options)
  if (metric === null) return []

  const limit = metric === 'euclidean' ? maxDistance * maxDistance : maxDistance
  const result = []

  scanDistanceWindow(arr, row, col, maxDistance, (r, c, dr, dc) => {
    if (metricDistance(metric, dr, dc) <= limit) result.push(cell(arr, r, c))
  })

  return result
}

const SPIRAL_MODES = ['outward', 'inward']
const SPIRAL_DIRECTIONS = ['clockwise', 'counterclockwise']

// Right -> down -> left -> up; counterclockwise turns the vertical steps around
const SPIRAL_STEPS = {
  clockwise: [[0, 1], [1, 0], [0, -1], [-1, 0]],
  counterclockwise: [[0, 1], [-1, 0], [0, -1], [1, 0]]
}

const gridMetrics = (arr) => {
  let total = 0
  let maxCols = 0

  arr.forEach((currentRow) => {
    if (!Array.isArray(currentRow)) return
    total += currentRow.length
    if (currentRow.length > maxCols) maxCols = currentRow.length
  })

  return { total, maxCols }
}

// Only jagged grids can overlap between perimeter legs, so remember cells
const pushSpiralCell = (arr, result, seen, maxCols, r, c) => {
  if (!inBounds(arr, r, c)) return

  const key = r * maxCols + c
  if (seen.has(key)) return

  seen.add(key)
  result.push(cell(arr, r, c))
}

const spiralOutward = (arr, origin, maxCols, direction, total) => {
  const [startRow, startCol] = origin
  const dirs = SPIRAL_STEPS[direction]
  const result = []

  if (inBounds(arr, startRow, startCol)) result.push(cell(arr, startRow, startCol))

  let r = startRow
  let c = startCol
  let steps = 1
  let leg = 0

  while (result.length < total) {
    const [dr, dc] = dirs[leg % 4]

    // Jump a leg that cannot contain a single cell instead of stepping it
    const emptyLeg = dr === 0
      ? r < 0 || r >= arr.length || !Array.isArray(arr[r]) || arr[r].length === 0
      : c < 0 || c >= maxCols

    if (emptyLeg) {
      r += dr * steps
      c += dc * steps
    } else {
      for (let i = 0; i < steps; i++) {
        r += dr
        c += dc
        if (inBounds(arr, r, c)) result.push(cell(arr, r, c))
        if (result.length === total) break
      }
    }

    leg++
    if (leg % 2 === 0) steps++
  }

  return result
}

const spiralInward = (arr, maxCols, direction) => {
  const result = []
  const seen = new Set()
  let top = 0
  let bottom = arr.length - 1
  let left = 0
  let right = maxCols - 1

  while (top <= bottom && left <= right) {
    if (direction === 'clockwise') {
      for (let c = left; c <= right; c++) pushSpiralCell(arr, result, seen, maxCols, top, c)
      top++
      for (let r = top; r <= bottom; r++) pushSpiralCell(arr, result, seen, maxCols, r, right)
      right--
      if (top <= bottom) {
        for (let c = right; c >= left; c--) pushSpiralCell(arr, result, seen, maxCols, bottom, c)
        bottom--
      }
      if (left <= right) {
        for (let r = bottom; r >= top; r--) pushSpiralCell(arr, result, seen, maxCols, r, left)
        left++
      }
    } else {
      for (let r = top; r <= bottom; r++) pushSpiralCell(arr, result, seen, maxCols, r, left)
      left++
      for (let c = left; c <= right; c++) pushSpiralCell(arr, result, seen, maxCols, bottom, c)
      bottom--
      if (left <= right) {
        for (let r = bottom; r >= top; r--) pushSpiralCell(arr, result, seen, maxCols, r, right)
        right--
      }
      if (top <= bottom) {
        for (let c = right; c >= left; c--) pushSpiralCell(arr, result, seen, maxCols, top, c)
        top++
      }
    }
  }

  return result
}
/**
 * Visit every existing cell of a grid in spiral order, either expanding
 * outward from a focal coordinate or peeling inward from the perimeter.
 * @param  {array} arr
 * @param  {object} [options]
 * @param  {string} [options.mode='outward']
 * @param  {string} [options.direction='clockwise']
 * @param  {number[]} [options.origin]
 */
export const spiral = (arr, options = {}) => {
  if (!Array.isArray(arr) || arr.length === 0) return []

  const settings = options === null ? {} : options
  const mode = settings.mode === undefined ? 'outward' : settings.mode
  const direction = settings.direction === undefined ? 'clockwise' : settings.direction

  if (!SPIRAL_MODES.includes(mode)) return []
  if (!SPIRAL_DIRECTIONS.includes(direction)) return []

  const { total, maxCols } = gridMetrics(arr)
  if (total === 0 || maxCols === 0) return []

  if (mode === 'inward') return spiralInward(arr, maxCols, direction)

  let origin
  if (settings.origin === undefined || settings.origin === null) {
    origin = [Math.floor(arr.length / 2), Math.floor(maxCols / 2)]
  } else {
    if (!isPair(settings.origin) || !inBounds(arr, settings.origin[0], settings.origin[1])) return []
    origin = settings.origin
  }

  return spiralOutward(arr, origin, maxCols, direction, total)
}
