import { metricRingProgress } from '../src/features/asset-locator/adapters/three/equipment-metrics';

test('progress follows the exact zero-to-maximum fraction without a positive floor', () => {
  expect([0, 1, 25, 50, 100].map(value => metricRingProgress(value, 100))).toEqual([0, .01, .25, .5, 1]);
  expect(metricRingProgress(200, 100)).toBe(1);
  expect(metricRingProgress(1, 1e12)).toBe(1e-12);
});

test.each([1, .001, 10, 1e12])('equal or single positive value %s fills its ring', value => {
  expect(metricRingProgress(value, value)).toBe(1);
});

test('the same duration has identical angular progress in seconds and minutes', () => {
  expect(metricRingProgress(600, 3600)).toBe(metricRingProgress(10, 60));
});

test.each([0, -1, NaN, Infinity])('zero or invalid value %s has no colored progress', value => {
  expect(metricRingProgress(value, 100)).toBe(0);
});

test.each([0, -1, NaN, Infinity])('invalid maximum %s cannot produce invalid geometry', maximum => {
  expect(metricRingProgress(1, maximum)).toBe(0);
});
