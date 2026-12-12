import { useRef, useState } from 'react';
import type { CameraPreset } from '../three/camera-motion';
import type { CameraState } from '../three/renderer';

/** Keep the explicit preset label until position or target actually changes. */
export function useCameraPreset() {
  const [selectedPreset, setSelectedPreset] = useState<CameraPreset | ''>('');
  const selectedCamera = useRef<CameraState | undefined>(undefined);
  const selectPreset = (preset: CameraPreset, camera: CameraState) => {
    selectedCamera.current = { position: [...camera.position], target: [...camera.target] };
    setSelectedPreset(preset);
  };
  const cameraMoved = (camera: CameraState) => {
    const selected = selectedCamera.current;
    if (selected && (['position', 'target'] as const).some(key =>
      selected[key].some((value, index) => Math.abs(value - camera[key][index]) > 1e-7))) {
      selectedCamera.current = undefined;
      setSelectedPreset('');
    }
  };
  return { selectedPreset, selectPreset, cameraMoved };
}
