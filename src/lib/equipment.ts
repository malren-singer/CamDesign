import { COGNEX_CAMERAS, CAMERA_SERIES } from "@/data/cognex-cameras";
import { COGNEX_LENSES } from "@/data/cognex-lenses";
import type { CognexCamera, CognexLens, LensMount } from "@/lib/types";
import { CUSTOM_CAMERA_SERIES } from "@/lib/types";

export function lensMatchesMount(lens: CognexLens, mount: string): boolean {
  return (
    lens.mount === mount ||
    lens.compatibleMounts.includes(mount as LensMount)
  );
}

export function isCustomLens(lens: CognexLens): boolean {
  return (
    lens.isCustom === true ||
    lens.manufacturer === "Custom" ||
    lens.id.startsWith("custom-lens")
  );
}

export function lensMeetsResolution(
  lens: CognexLens,
  resolutionMp: number,
): boolean {
  if (isCustomLens(lens)) return true;
  return lens.maxResolutionMp >= resolutionMp;
}
export function getAllCameras(customCameras: CognexCamera[]): CognexCamera[] {
  return [...COGNEX_CAMERAS, ...customCameras];
}

export function getAllLenses(customLenses: CognexLens[]): CognexLens[] {
  return [...COGNEX_LENSES, ...customLenses];
}

export function getAllCameraSeries(customCameras: CognexCamera[]): string[] {
  const customSeries = customCameras.length > 0 ? [CUSTOM_CAMERA_SERIES] : [];
  return [...CAMERA_SERIES, ...customSeries];
}

export function findCameraById(
  id: string,
  customCameras: CognexCamera[],
): CognexCamera | undefined {
  return getAllCameras(customCameras).find((c) => c.id === id);
}

export function findLensById(
  id: string,
  customLenses: CognexLens[],
): CognexLens | undefined {
  return getAllLenses(customLenses).find((l) => l.id === id);
}

export function getCamerasForSeries(
  series: string,
  customCameras: CognexCamera[],
): CognexCamera[] {
  if (series === CUSTOM_CAMERA_SERIES) {
    return customCameras;
  }
  return COGNEX_CAMERAS.filter((c) => c.series === series);
}

export function getCompatibleLensesAll(
  mount: string,
  resolutionMp: number,
  customLenses: CognexLens[],
): CognexLens[] {
  return getAllLenses(customLenses).filter((l) => lensMatchesMount(l, mount));
}

/** Objectifs recommandés pour la résolution caméra (les persos sont toujours inclus) */
export function getRecommendedLenses(
  mount: string,
  resolutionMp: number,
  customLenses: CognexLens[],
): CognexLens[] {
  return getCompatibleLensesAll(mount, resolutionMp, customLenses).filter((l) =>
    lensMeetsResolution(l, resolutionMp),
  );
}

export function splitLensesByOrigin(lenses: CognexLens[]): {
  catalog: CognexLens[];
  custom: CognexLens[];
} {
  return {
    catalog: lenses.filter((l) => !isCustomLens(l)),
    custom: lenses.filter((l) => isCustomLens(l)),
  };
}