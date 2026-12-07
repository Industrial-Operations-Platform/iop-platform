import { expect, type Locator, type Page } from '@playwright/test';
import { PerspectiveCamera, Vector3 } from 'three';
import { presetCamera } from '../src/features/asset-locator/adapters/three/camera-motion';

/** Project synthetic scene points after the viewer's explicit Top view action. */
export async function hoverTopView(page: Page, canvas: Locator, point: [number, number, number], target: [number, number, number] = [0, 0, 0], distance = Math.hypot(80, 95, 105)) {
  await expect(async () => { await canvas.scrollIntoViewIfNeeded(); }).toPass({ timeout: 5000 });
  const bounds = (await canvas.boundingBox())!;
  const camera = new PerspectiveCamera(45, bounds.width / bounds.height, .1, 1500);
  camera.position.set(target[0], target[1] + distance, target[2]);
  presetCamera(camera, new Vector3(...target), 'top');
  camera.updateMatrixWorld();
  const projected = new Vector3(...point).project(camera);
  await page.mouse.move(bounds.x + (projected.x + 1) * bounds.width / 2,
    bounds.y + (1 - projected.y) * bounds.height / 2);
}
