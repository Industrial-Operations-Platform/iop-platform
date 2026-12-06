import type { Locator, Page } from '@playwright/test';
import { PerspectiveCamera, Vector3 } from 'three';

/** Project synthetic scene points after the viewer's explicit Top view action. */
export async function hoverTopView(page: Page, canvas: Locator, point: [number, number, number]) {
  await canvas.scrollIntoViewIfNeeded();
  const bounds = (await canvas.boundingBox())!;
  const camera = new PerspectiveCamera(45, bounds.width / bounds.height, .1, 1500);
  camera.position.set(0, 140, .01);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const projected = new Vector3(...point).project(camera);
  await page.mouse.move(bounds.x + (projected.x + 1) * bounds.width / 2,
    bounds.y + (1 - projected.y) * bounds.height / 2);
}
