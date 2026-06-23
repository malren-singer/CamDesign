import type {
  CognexCamera,
  CognexLens,
  CustomCameraDraft,
  CustomLensDraft,
} from "@/lib/types";
import { CUSTOM_CAMERA_SERIES } from "@/lib/types";

const CAMERAS_KEY = "camdesign-custom-cameras";
const LENSES_KEY = "camdesign-custom-lenses";

function loadJson<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function saveJson<T>(key: string, items: T[]): void {
  localStorage.setItem(key, JSON.stringify(items));
}

export function loadCustomCameras(): CognexCamera[] {
  return loadJson<CognexCamera>(CAMERAS_KEY);
}

export function loadCustomLenses(): CognexLens[] {
  return loadJson<CognexLens>(LENSES_KEY).map((lens) => ({
    ...lens,
    isCustom: true,
    manufacturer: lens.manufacturer ?? "Custom",
    compatibleMounts:
      lens.compatibleMounts?.length > 0
        ? lens.compatibleMounts
        : [lens.mount],
  }));
}

export function saveCustomCameras(cameras: CognexCamera[]): void {
  saveJson(CAMERAS_KEY, cameras);
}

export function saveCustomLenses(lenses: CognexLens[]): void {
  saveJson(LENSES_KEY, lenses);
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

export function megapixelsFromResolution(
  widthPx: number,
  heightPx: number,
): number {
  return round4((widthPx * heightPx) / 1_000_000);
}

export function aspectRatio(widthPx: number, heightPx: number): number {
  if (heightPx <= 0) return 4 / 3;
  return widthPx / heightPx;
}

/** Résolution entière conservant le ratio d'aspect, pour un total de MP donné */
export function resolutionFromMegapixels(
  megapixels: number,
  aspect: number,
): { width: number; height: number } {
  if (megapixels <= 0 || aspect <= 0) {
    return { width: 0, height: 0 };
  }
  const totalPx = megapixels * 1_000_000;
  const height = Math.round(Math.sqrt(totalPx / aspect));
  const width = Math.round(height * aspect);
  return { width: Math.max(width, 1), height: Math.max(height, 1) };
}

/** Dimensions capteur à partir de la diagonale et du ratio d'aspect */
export function sensorSizeFromDiagonal(
  diagonalMm: number,
  aspect: number,
): { widthMm: number; heightMm: number } {
  if (diagonalMm <= 0 || aspect <= 0) {
    return { widthMm: 0, heightMm: 0 };
  }
  const heightMm = diagonalMm / Math.sqrt(aspect ** 2 + 1);
  const widthMm = heightMm * aspect;
  return { widthMm: round2(widthMm), heightMm: round2(heightMm) };
}

export function diagonalFromSensor(widthMm: number, heightMm: number): number {
  return round2(Math.sqrt(widthMm ** 2 + heightMm ** 2));
}

/** Dimensions capteur à partir résolution + taille pixel (µm) */
export function sensorSizeFromPixels(
  widthPx: number,
  heightPx: number,
  pixelUmX: number,
  pixelUmY: number,
): { widthMm: number; heightMm: number } {
  return {
    widthMm: round2((widthPx * pixelUmX) / 1000),
    heightMm: round2((heightPx * pixelUmY) / 1000),
  };
}

export function pixelSizeFromSensorRect(
  sensorWidthMm: number,
  sensorHeightMm: number,
  resolutionWidth: number,
  resolutionHeight: number,
): { pixelUmX: number; pixelUmY: number } {
  return {
    pixelUmX:
      resolutionWidth > 0
        ? round2((sensorWidthMm / resolutionWidth) * 1000)
        : 0,
    pixelUmY:
      resolutionHeight > 0
        ? round2((sensorHeightMm / resolutionHeight) * 1000)
        : 0,
  };
}

export type DraftChangeSource =
  | "megapixels"
  | "resolutionWidth"
  | "resolutionHeight"
  | "sensorDiagonalMm"
  | "sensorWidthMm"
  | "sensorHeightMm"
  | "pixelSizeUm"
  | "pixelSizeUmY"
  | "pixelShape"
  | "autoResolutionFromMp"
  | "autoSensorFromDiagonal"
  | "other";

/** Recalcule les champs dérivés du brouillon caméra */
export function reconcileCustomCameraDraft(
  draft: CustomCameraDraft,
  source: DraftChangeSource,
): CustomCameraDraft {
  const next = { ...draft };
  const aspect = aspectRatio(next.resolutionWidth, next.resolutionHeight);
  const pixelY =
    next.pixelShape === "square" ? next.pixelSizeUm : next.pixelSizeUmY;

  // Résolution ↔ MP
  if (next.autoResolutionFromMp && source !== "resolutionWidth" && source !== "resolutionHeight") {
    const res = resolutionFromMegapixels(next.megapixels, aspect);
    next.resolutionWidth = res.width;
    next.resolutionHeight = res.height;
  } else if (
    !next.autoResolutionFromMp &&
    (source === "resolutionWidth" || source === "resolutionHeight")
  ) {
    next.megapixels = megapixelsFromResolution(
      next.resolutionWidth,
      next.resolutionHeight,
    );
  }

  const aspectAfter = aspectRatio(next.resolutionWidth, next.resolutionHeight);

  // Capteur ↔ diagonale ou pixels
  if (next.autoSensorFromDiagonal && source !== "sensorWidthMm" && source !== "sensorHeightMm") {
    const size = sensorSizeFromDiagonal(next.sensorDiagonalMm, aspectAfter);
    next.sensorWidthMm = size.widthMm;
    next.sensorHeightMm = size.heightMm;
  } else if (
    !next.autoSensorFromDiagonal &&
    (source === "pixelSizeUm" ||
      source === "pixelSizeUmY" ||
      source === "pixelShape" ||
      source === "resolutionWidth" ||
      source === "resolutionHeight" ||
      source === "megapixels" ||
      source === "autoResolutionFromMp")
  ) {
    const size = sensorSizeFromPixels(
      next.resolutionWidth,
      next.resolutionHeight,
      next.pixelSizeUm,
      pixelY,
    );
    next.sensorWidthMm = size.widthMm;
    next.sensorHeightMm = size.heightMm;
    next.sensorDiagonalMm = diagonalFromSensor(size.widthMm, size.heightMm);
  } else if (source === "sensorWidthMm" || source === "sensorHeightMm") {
    next.sensorDiagonalMm = diagonalFromSensor(
      next.sensorWidthMm,
      next.sensorHeightMm,
    );
    const pixels = pixelSizeFromSensorRect(
      next.sensorWidthMm,
      next.sensorHeightMm,
      next.resolutionWidth,
      next.resolutionHeight,
    );
    next.pixelSizeUm = pixels.pixelUmX;
    if (next.pixelShape === "rectangular") {
      next.pixelSizeUmY = pixels.pixelUmY;
    }
  } else if (source === "sensorDiagonalMm") {
    const size = sensorSizeFromDiagonal(next.sensorDiagonalMm, aspectAfter);
    next.sensorWidthMm = size.widthMm;
    next.sensorHeightMm = size.heightMm;
  }

  if (next.pixelShape === "square") {
    next.pixelSizeUmY = next.pixelSizeUm;
  }

  if (
    source !== "megapixels" &&
    !next.autoResolutionFromMp &&
    source !== "resolutionWidth" &&
    source !== "resolutionHeight"
  ) {
    next.megapixels = megapixelsFromResolution(
      next.resolutionWidth,
      next.resolutionHeight,
    );
  }

  return next;
}

export function buildCustomCamera(draft: CustomCameraDraft): CognexCamera {
  const reconciled = reconcileCustomCameraDraft(draft, "other");
  const id = newId("custom-cam");
  const pixelY =
    reconciled.pixelShape === "square"
      ? reconciled.pixelSizeUm
      : reconciled.pixelSizeUmY;
  const diagonal =
    reconciled.sensorDiagonalMm > 0
      ? reconciled.sensorDiagonalMm
      : diagonalFromSensor(
          reconciled.sensorWidthMm,
          reconciled.sensorHeightMm,
        );

  return {
    id,
    series: CUSTOM_CAMERA_SERIES,
    model: reconciled.name,
    fullName: reconciled.name,
    sensorType: "area",
    sensorFormat: "Personnalisé",
    sensorWidthMm: reconciled.sensorWidthMm,
    sensorHeightMm: reconciled.sensorHeightMm,
    sensorDiagonalMm: diagonal,
    pixelSizeUm: reconciled.pixelSizeUm,
    pixelSizeUmY:
      reconciled.pixelShape === "rectangular" &&
      Math.abs(pixelY - reconciled.pixelSizeUm) > 0.001
        ? pixelY
        : undefined,
    resolutionWidth: reconciled.resolutionWidth,
    resolutionHeight: reconciled.resolutionHeight,
    maxFps: reconciled.maxFps,
    shutterType: reconciled.shutterType,
    color: reconciled.color,
    lensMount: reconciled.lensMount,
    bitDepth: reconciled.bitDepth,
    notes: reconciled.notes || "Caméra personnalisée",
    isCustom: true,
  };
}

export function buildCustomLens(draft: CustomLensDraft): CognexLens {
  const id = newId("custom-lens");
  return {
    id,
    partNumber: draft.partNumber || "CUSTOM",
    name: draft.name,
    focalLengthMm: draft.focalLengthMm,
    mount: draft.mount,
    maxResolutionMp: draft.maxResolutionMp,
    minAperture: draft.minAperture,
    maxAperture: draft.maxAperture,
    manufacturer: "Custom",
    compatibleMounts: [draft.mount],
    notes: draft.notes || undefined,
    isCustom: true,
  };
}

/** @deprecated Utiliser sensorSizeFromPixels */
export function sensorSizeFromResolution(
  widthPx: number,
  heightPx: number,
  pixelSizeUm: number,
): { widthMm: number; heightMm: number } {
  return sensorSizeFromPixels(widthPx, heightPx, pixelSizeUm, pixelSizeUm);
}

/** @deprecated Utiliser pixelSizeFromSensorRect */
export function pixelSizeFromSensor(
  sensorWidthMm: number,
  resolutionWidth: number,
): number {
  if (resolutionWidth <= 0) return 0;
  return (sensorWidthMm / resolutionWidth) * 1000;
}

export function isCustomId(id: string): boolean {
  return id.startsWith("custom-");
}
