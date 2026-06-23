import type {
  CognexCamera,
  ManualParams,
  SystemParam,
  VisionSystemInputs,
  VisionSystemResults,
} from "./types";

const C_MOUNT_FLANGE_MM = 17.526;

/**
 * Magnification due aux bagues d'extension C-Mount.
 * M = 1 + B/f  (modèle lentille mince, B = extension totale)
 */
export function extensionMagnification(
  extensionMm: number,
  focalLengthMm: number,
): number {
  if (focalLengthMm <= 0) return 1;
  return 1 + extensionMm / focalLengthMm;
}

/**
 * Distance de travail effective tenant compte des bagues.
 * La bague réduit la WD minimale ; pour une WD donnée, le FOV diminue.
 */
export function effectiveMagnificationFactor(
  extensionMm: number,
  focalLengthMm: number,
): number {
  return extensionMagnification(extensionMm, focalLengthMm);
}

/** FOV horizontal (mm) à partir de WD, focale et taille capteur */
export function fovFromWorkingDistance(
  sensorWidthMm: number,
  focalLengthMm: number,
  workingDistanceMm: number,
  extensionMm: number,
): number {
  const mag = effectiveMagnificationFactor(extensionMm, focalLengthMm);
  return (sensorWidthMm * workingDistanceMm) / (focalLengthMm * mag);
}

export function fovVerticalFromHorizontal(
  fovHorizontalMm: number,
  sensorWidthMm: number,
  sensorHeightMm: number,
): number {
  if (sensorWidthMm <= 0) return 0;
  return fovHorizontalMm * (sensorHeightMm / sensorWidthMm);
}

export function fovHorizontalFromVertical(
  fovVerticalMm: number,
  sensorWidthMm: number,
  sensorHeightMm: number,
): number {
  if (sensorHeightMm <= 0) return 0;
  return fovVerticalMm * (sensorWidthMm / sensorHeightMm);
}

/** WD à partir du FOV horizontal */
export function workingDistanceFromFov(
  sensorWidthMm: number,
  focalLengthMm: number,
  fovHorizontalMm: number,
  extensionMm: number,
): number {
  const mag = effectiveMagnificationFactor(extensionMm, focalLengthMm);
  if (sensorWidthMm <= 0 || fovHorizontalMm <= 0) return 0;
  return (fovHorizontalMm * focalLengthMm * mag) / sensorWidthMm;
}

/** Focale à partir du FOV et WD */
export function focalLengthFromFov(
  sensorWidthMm: number,
  fovHorizontalMm: number,
  workingDistanceMm: number,
  extensionMm: number,
): number {
  if (fovHorizontalMm <= 0 || workingDistanceMm <= 0) return 0;
  // f * (1 + B/f) = sensor * WD / FOV  →  résolution quadratique
  // f + B = sensor * WD / FOV
  const target = (sensorWidthMm * workingDistanceMm) / fovHorizontalMm;
  return Math.max(target - extensionMm, 0.1);
}

/** µm/px à partir du FOV */
export function umPerPixelFromFov(
  fovMm: number,
  resolutionPx: number,
): number {
  if (resolutionPx <= 0) return 0;
  return (fovMm * 1000) / resolutionPx;
}

export function fovFromUmPerPixel(
  umPerPixel: number,
  resolutionPx: number,
): number {
  return (umPerPixel * resolutionPx) / 1000;
}

/** FOV angulaire (degrés) */
export function angularFovDeg(sensorSizeMm: number, focalLengthMm: number): number {
  if (focalLengthMm <= 0) return 0;
  return (2 * Math.atan(sensorSizeMm / (2 * focalLengthMm)) * 180) / Math.PI;
}

/** Profondeur de champ approximative (simplifiée) */
export function approximateDof(
  workingDistanceMm: number,
  focalLengthMm: number,
  fNumber: number,
): number | null {
  if (fNumber <= 0 || focalLengthMm <= 0) return null;
  const coc = 0.005; // mm, cercle de confusion typique vision industrielle
  const hyperfocal =
    (focalLengthMm * focalLengthMm) / (fNumber * coc) + focalLengthMm;
  const dofNear =
    (workingDistanceMm * (hyperfocal - focalLengthMm)) /
    (hyperfocal + workingDistanceMm - 2 * focalLengthMm);
  const dofFar =
    (workingDistanceMm * (hyperfocal - focalLengthMm)) /
    (hyperfocal - workingDistanceMm);
  if (!Number.isFinite(dofNear) || !Number.isFinite(dofFar)) return null;
  return Math.abs(dofFar - dofNear);
}

export function computeVisionSystem(
  camera: CognexCamera,
  lensFocalMm: number,
  extensionMm: number,
  manual: ManualParams,
  inputs: VisionSystemInputs,
  fNumber = 8,
): VisionSystemResults & { warning?: string } {
  let f = manual.focalLength ? inputs.focalLengthMm : lensFocalMm;
  if (f <= 0) f = lensFocalMm;

  let fovH: number | null = null;
  if (manual.fovHorizontal) {
    fovH = inputs.fovHorizontalMm;
  } else if (manual.umPerPixel) {
    fovH = fovFromUmPerPixel(inputs.umPerPixel, camera.resolutionWidth);
  } else if (manual.magnification && inputs.magnification > 0) {
    fovH = camera.sensorWidthMm / inputs.magnification;
  } else if (manual.fovVertical) {
    fovH = fovHorizontalFromVertical(
      inputs.fovVerticalMm,
      camera.sensorWidthMm,
      camera.sensorHeightMm,
    );
  }

  let wd: number | null = manual.workingDistance ? inputs.workingDistanceMm : null;

  const primaryKnown = [wd, f, fovH].filter((v) => v !== null && v > 0).length;

  let warning: string | undefined;
  if (primaryKnown >= 2) {
    if (fovH === null || fovH <= 0) {
      fovH = fovFromWorkingDistance(
        camera.sensorWidthMm,
        f,
        wd!,
        extensionMm,
      );
    } else if (wd === null || wd <= 0) {
      wd = workingDistanceFromFov(
        camera.sensorWidthMm,
        f,
        fovH,
        extensionMm,
      );
    } else if (!manual.focalLength) {
      // WD + FOV connus → recalculer la focale si non verrouillée
      f = focalLengthFromFov(
        camera.sensorWidthMm,
        fovH,
        wd,
        extensionMm,
      );
    } else {
      // WD + f + FOV tous fournis → vérifier cohérence
      const expectedFov = fovFromWorkingDistance(
        camera.sensorWidthMm,
        f,
        wd,
        extensionMm,
      );
      const delta = Math.abs(expectedFov - fovH) / fovH;
      if (delta > 0.01) {
        warning =
          "Paramètres sur-contraints : le FOV a été recalculé à partir de WD et focale.";
        fovH = expectedFov;
      }
    }
  } else if (primaryKnown === 1) {
    warning =
      "Cochez au moins deux paramètres (WD, focale ou FOV/µm/px) pour lancer le calcul.";
    wd = wd ?? inputs.workingDistanceMm;
    fovH = fovH ?? inputs.fovHorizontalMm;
    if (fovH > 0 && wd > 0 && f > 0) {
      fovH = fovFromWorkingDistance(
        camera.sensorWidthMm,
        f,
        wd,
        extensionMm,
      );
    }
  } else {
    wd = inputs.workingDistanceMm;
    fovH = inputs.fovHorizontalMm;
  }

  wd = wd ?? 0;
  fovH = fovH ?? 0;

  let fovV = manual.fovVertical
    ? inputs.fovVerticalMm
    : fovVerticalFromHorizontal(
        fovH,
        camera.sensorWidthMm,
        camera.sensorHeightMm,
      );

  if (manual.fovVertical && !manual.fovHorizontal && !manual.umPerPixel && !manual.magnification) {
    fovH = fovHorizontalFromVertical(
      fovV,
      camera.sensorWidthMm,
      camera.sensorHeightMm,
    );
  }

  const umPx = manual.umPerPixel
    ? inputs.umPerPixel
    : umPerPixelFromFov(fovH, camera.resolutionWidth);

  const mag = manual.magnification
    ? inputs.magnification
    : fovH > 0
      ? camera.sensorWidthMm / fovH
      : 0;

  const extMag = effectiveMagnificationFactor(extensionMm, f);
  const pixelsPerMmH = fovH > 0 ? camera.resolutionWidth / fovH : 0;
  const pixelsPerMmV = fovV > 0 ? camera.resolutionHeight / fovV : 0;

  return {
    workingDistanceMm: wd,
    focalLengthMm: f,
    fovHorizontalMm: fovH,
    fovVerticalMm: fovV,
    umPerPixel: umPx,
    magnification: mag,
    extensionTotalMm: extensionMm,
    angularFovHorizontalDeg: angularFovDeg(camera.sensorWidthMm, f),
    angularFovVerticalDeg: angularFovDeg(camera.sensorHeightMm, f),
    minFeatureDetectableUm: umPx * 3,
    pixelsPerMmHorizontal: pixelsPerMmH,
    pixelsPerMmVertical: pixelsPerMmV,
    effectiveFocalLengthMm: f * extMag,
    depthOfFieldApproxMm: approximateDof(wd, f, fNumber),
    warning,
  };
}

export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("fr-FR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export { C_MOUNT_FLANGE_MM };
