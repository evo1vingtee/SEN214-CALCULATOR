/**
 * Pure TypeScript Statistics Library.
 * Computes descriptive statistics for a list of numerical data points.
 */

export interface StatsResult {
  count: number;
  sum: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  range: number;
  variancePop: number;
  varianceSample: number;
  stdDevPop: number;
  stdDevSample: number;
}

/**
 * Computes a standard set of statistics on an array of numbers.
 */
export function computeStats(numbers: number[]): StatsResult {
  if (!Array.isArray(numbers) || numbers.length === 0) {
    throw new Error("Dataset cannot be empty");
  }

  // Ensure all values are actual numbers
  for (let i = 0; i < numbers.length; i++) {
    if (typeof numbers[i] !== 'number' || isNaN(numbers[i])) {
      throw new Error(`Invalid data point at index ${i + 1}. Must be a valid number.`);
    }
  }

  const count = numbers.length;
  const sum = numbers.reduce((acc, val) => acc + val, 0);
  const mean = sum / count;

  // Median
  const sorted = [...numbers].sort((a, b) => a - b);
  let median: number;
  if (count % 2 === 1) {
    median = sorted[Math.floor(count / 2)];
  } else {
    median = (sorted[count / 2 - 1] + sorted[count / 2]) / 2;
  }

  const min = sorted[0];
  const max = sorted[count - 1];
  const range = max - min;

  // Variance
  const sqDiffSum = numbers.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0);
  
  const variancePop = sqDiffSum / count;
  // Sample variance is undefined/0 if count is 1
  const varianceSample = count > 1 ? sqDiffSum / (count - 1) : 0;

  const stdDevPop = Math.sqrt(variancePop);
  const stdDevSample = Math.sqrt(varianceSample);

  // Precision cleanups
  const clean = (val: number) => parseFloat(val.toPrecision(12));

  return {
    count,
    sum: clean(sum),
    mean: clean(mean),
    median: clean(median),
    min: clean(min),
    max: clean(max),
    range: clean(range),
    variancePop: clean(variancePop),
    varianceSample: clean(varianceSample),
    stdDevPop: clean(stdDevPop),
    stdDevSample: clean(stdDevSample),
  };
}
