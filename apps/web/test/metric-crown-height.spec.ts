import { metricCrownHeight } from '../src/features/asset-locator/adapters/three/equipment-metrics';

test('positive extrema bound the nominal range while logarithmic scaling preserves intermediate differences around an outlier', () => {
  const values = [1, 2, 10, 1e6, 1e12];
  const heights = values.map(value => metricCrownHeight(value, 1, 1e12));
  expect(heights[0]).toBe(.55);
  expect(heights.at(-1)).toBe(2.4);
  expect(heights[3]).toBeCloseTo(1.475);
  for (let index = 1; index < heights.length; index++) expect(heights[index]).toBeGreaterThan(heights[index - 1]);
  expect(metricCrownHeight(1e15, 1, 1e12)).toBe(2.4);
  expect(metricCrownHeight(.1, 1, 1e12)).toBe(.55);
});

test.each([1, .001, 10, 1e12])('equal or single positive value %s uses a stable middle height', value => {
  expect(metricCrownHeight(value, value, value)).toBe(1.475);
});

test('heights remain equivalent when seconds are converted to minutes and tolerate very wide positive ranges', () => {
  expect(metricCrownHeight(600, 60, 3600)).toBeCloseTo(metricCrownHeight(10, 1, 60), 12);
  const heights = [1e-200, 1, 1e200].map(value => metricCrownHeight(value, 1e-200, 1e200));
  expect(heights).toEqual([.55, 1.475, 2.4]);
});

test.each([0, -1, NaN, Infinity])('zero or invalid value %s has no raised crown', value => {
  expect(metricCrownHeight(value, 1, 100)).toBe(0);
});

test('empty ranges keep zero flat; invalid bounds cannot produce an infinite height', () => {
  expect(metricCrownHeight(0, 0, 0)).toBe(0);
  expect(metricCrownHeight(1, 0, 0)).toBe(0);
  expect(metricCrownHeight(1, 1, Infinity)).toBe(0);
  expect(metricCrownHeight(1, 0, 1)).toBe(1.475);
});
