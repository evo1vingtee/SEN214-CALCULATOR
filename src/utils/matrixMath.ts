/**
 * Pure TypeScript Matrix Algebra Library.
 * Supports matrices of size 2x2 up to 4x4 (and generic square matrices).
 * Matrices are represented as 2D arrays: number[][].
 */

/**
 * Validates that the input is a valid matrix of numbers.
 */
export function validateMatrix(A: number[][]): void {
  if (!Array.isArray(A) || A.length === 0) {
    throw new Error("Matrix must be a non-empty 2D array");
  }
  const cols = A[0].length;
  if (cols === 0) {
    throw new Error("Matrix must have at least one column");
  }
  for (let r = 0; r < A.length; r++) {
    if (!Array.isArray(A[r]) || A[r].length !== cols) {
      throw new Error("Matrix must have uniform rows");
    }
    for (let c = 0; c < cols; c++) {
      if (typeof A[r][c] !== 'number' || isNaN(A[r][c])) {
        throw new Error(`Invalid element at cell [${r + 1}, ${c + 1}]. Must be a number.`);
      }
    }
  }
}

/**
 * Adds two matrices of identical dimensions.
 */
export function addMatrices(A: number[][], B: number[][]): number[][] {
  validateMatrix(A);
  validateMatrix(B);
  const rows = A.length;
  const cols = A[0].length;

  if (rows !== B.length || cols !== B[0].length) {
    throw new Error("Matrices must have matching dimensions for addition");
  }

  const result: number[][] = [];
  for (let r = 0; r < rows; r++) {
    result[r] = [];
    for (let c = 0; c < cols; c++) {
      result[r][c] = A[r][c] + B[r][c];
    }
  }
  return result;
}

/**
 * Subtracts matrix B from matrix A.
 */
export function subtractMatrices(A: number[][], B: number[][]): number[][] {
  validateMatrix(A);
  validateMatrix(B);
  const rows = A.length;
  const cols = A[0].length;

  if (rows !== B.length || cols !== B[0].length) {
    throw new Error("Matrices must have matching dimensions for subtraction");
  }

  const result: number[][] = [];
  for (let r = 0; r < rows; r++) {
    result[r] = [];
    for (let c = 0; c < cols; c++) {
      result[r][c] = A[r][c] - B[r][c];
    }
  }
  return result;
}

/**
 * Multiplies matrix A and matrix B.
 */
export function multiplyMatrices(A: number[][], B: number[][]): number[][] {
  validateMatrix(A);
  validateMatrix(B);
  const rowsA = A.length;
  const colsA = A[0].length;
  const rowsB = B.length;
  const colsB = B[0].length;

  if (colsA !== rowsB) {
    throw new Error(`Inner dimension mismatch for multiplication: Columns of A (${colsA}) must equal Rows of B (${rowsB})`);
  }

  const result: number[][] = [];
  for (let r = 0; r < rowsA; r++) {
    result[r] = [];
    for (let c = 0; c < colsB; c++) {
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += A[r][k] * B[k][c];
      }
      result[r][c] = sum;
    }
  }
  return result;
}

/**
 * Computes the transpose of a matrix.
 */
export function transposeMatrix(A: number[][]): number[][] {
  validateMatrix(A);
  const rows = A.length;
  const cols = A[0].length;

  const result: number[][] = [];
  for (let c = 0; c < cols; c++) {
    result[c] = [];
    for (let r = 0; r < rows; r++) {
      result[c][r] = A[r][c];
    }
  }
  return result;
}

/**
 * Computes the determinant of a square matrix recursively (Laplace expansion).
 */
export function getDeterminant(A: number[][]): number {
  validateMatrix(A);
  const n = A.length;
  if (n !== A[0].length) {
    throw new Error("Determinant is only defined for square matrices");
  }

  if (n === 1) {
    return A[0][0];
  }
  if (n === 2) {
    return A[0][0] * A[1][1] - A[0][1] * A[1][0];
  }

  let det = 0;
  for (let c = 0; c < n; c++) {
    const sub = getSubmatrix(A, 0, c);
    const sign = c % 2 === 0 ? 1 : -1;
    det += sign * A[0][c] * getDeterminant(sub);
  }
  return det;
}

/**
 * Obtains the submatrix by excluding a specific row and column.
 */
function getSubmatrix(A: number[][], rowToExclude: number, colToExclude: number): number[][] {
  const result: number[][] = [];
  const n = A.length;
  let newRowIdx = 0;
  for (let r = 0; r < n; r++) {
    if (r === rowToExclude) continue;
    result[newRowIdx] = [];
    for (let c = 0; c < n; c++) {
      if (c === colToExclude) continue;
      result[newRowIdx].push(A[r][c]);
    }
    newRowIdx++;
  }
  return result;
}

/**
 * Computes the inverse of a square matrix using the adjugate method.
 */
export function invertMatrix(A: number[][]): number[][] {
  validateMatrix(A);
  const n = A.length;
  if (n !== A[0].length) {
    throw new Error("Inverse is only defined for square matrices");
  }

  const det = getDeterminant(A);
  if (Math.abs(det) < 1e-9) {
    throw new Error("Matrix is singular (determinant is 0) and cannot be inverted");
  }

  if (n === 1) {
    return [[1 / A[0][0]]];
  }

  // Generate Cofactor Matrix (transposed to make Adjugate)
  const adj: number[][] = [];
  for (let r = 0; r < n; r++) {
    adj[r] = [];
  }

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const sub = getSubmatrix(A, r, c);
      const sign = (r + c) % 2 === 0 ? 1 : -1;
      const cofactor = sign * getDeterminant(sub);
      // Transpose: cofactor at (r, c) goes to adjugate at (c, r)
      adj[c][r] = cofactor;
    }
  }

  // Divide adjugate matrix by determinant
  const result: number[][] = [];
  for (let r = 0; r < n; r++) {
    result[r] = [];
    for (let c = 0; c < n; c++) {
      // Avoid division precision artifacts like -0
      const val = adj[r][c] / det;
      result[r][c] = Math.abs(val) < 1e-14 ? 0 : parseFloat(val.toPrecision(12));
    }
  }
  return result;
}
