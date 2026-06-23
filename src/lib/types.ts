export type SensorType = "area" | "linescan";

export type LensMount = "C-Mount" | "M12" | "Integrated" | "F-Mount";

export interface CognexCamera {
  id: string;
  series: string;
  model: string;
  fullName: string;
  sensorType: SensorType;
  sensorFormat: string;
  sensorWidthMm: number;
  sensorHeightMm: number;
  sensorDiagonalMm: number;
  pixelSizeUm: number;
  pixelSizeUmY?: number;
  resolutionWidth: number;
  resolutionHeight: number;
  maxFps: number;
  shutterType: "global" | "rolling";
  color: "mono" | "color" | "both";
  lensMount: LensMount;
  bitDepth: number;
  notes?: string;
  isCustom?: boolean;
}

export interface CognexLens {
  id: string;
  partNumber: string;
  name: string;
  focalLengthMm: number;
  mount: LensMount;
  maxResolutionMp: number;
  minAperture?: number;
  maxAperture?: number;
  manufacturer: "Cognex" | "Third-party" | "Custom";
  compatibleMounts: LensMount[];
  notes?: string;
  isCustom?: boolean;
}

export interface ExtensionRing {
  id: string;
  partNumber: string;
  name: string;
  lengthMm: number;
  manufacturer: "Cognex" | "Standard";
  kit?: string;
}

export type SystemParam =
  | "workingDistance"
  | "focalLength"
  | "fovHorizontal"
  | "fovVertical"
  | "umPerPixel"
  | "magnification";

/** @deprecated Utiliser SystemParam */
export type DrivenField = SystemParam;

export type ManualParams = Record<SystemParam, boolean>;

export const DEFAULT_MANUAL_PARAMS: ManualParams = {
  workingDistance: true,
  focalLength: false,
  fovHorizontal: false,
  fovVertical: false,
  umPerPixel: false,
  magnification: false,
};

export interface VisionSystemInputs {
  workingDistanceMm: number;
  focalLengthMm: number;
  fovHorizontalMm: number;
  fovVerticalMm: number;
  umPerPixel: number;
  magnification: number;
  extensionTotalMm: number;
}

export interface VisionSystemResults extends VisionSystemInputs {
  angularFovHorizontalDeg: number;
  angularFovVerticalDeg: number;
  minFeatureDetectableUm: number;
  pixelsPerMmHorizontal: number;
  pixelsPerMmVertical: number;
  effectiveFocalLengthMm: number;
  depthOfFieldApproxMm: number | null;
}

export const CUSTOM_CAMERA_SERIES = "Personnalisées";

export type PixelShape = "square" | "rectangular";

export interface CustomCameraDraft {
  name: string;
  pixelShape: PixelShape;
  pixelSizeUm: number;
  pixelSizeUmY: number;
  megapixels: number;
  sensorDiagonalMm: number;
  sensorWidthMm: number;
  sensorHeightMm: number;
  resolutionWidth: number;
  resolutionHeight: number;
  autoResolutionFromMp: boolean;
  autoSensorFromDiagonal: boolean;
  lensMount: LensMount;
  maxFps: number;
  shutterType: "global" | "rolling";
  color: "mono" | "color" | "both";
  bitDepth: number;
  notes: string;
}

export interface CustomLensDraft {
  name: string;
  partNumber: string;
  focalLengthMm: number;
  mount: LensMount;
  maxResolutionMp: number;
  minAperture: number;
  maxAperture: number;
  notes: string;
}

export const DEFAULT_CUSTOM_CAMERA: CustomCameraDraft = {
  name: "Ma caméra",
  pixelShape: "square",
  pixelSizeUm: 3.45,
  pixelSizeUmY: 3.45,
  megapixels: 3.15,
  sensorDiagonalMm: 8.96,
  sensorWidthMm: 7.18,
  sensorHeightMm: 5.32,
  resolutionWidth: 2048,
  resolutionHeight: 1536,
  autoResolutionFromMp: false,
  autoSensorFromDiagonal: false,
  lensMount: "C-Mount",
  maxFps: 30,
  shutterType: "global",
  color: "mono",
  bitDepth: 8,
  notes: "",
};

export const DEFAULT_CUSTOM_LENS: CustomLensDraft = {
  name: "Mon objectif",
  partNumber: "CUSTOM-001",
  focalLengthMm: 16,
  mount: "C-Mount",
  maxResolutionMp: 12,
  minAperture: 1.4,
  maxAperture: 16,
  notes: "",
};

export interface VisionSystemState {
  cameraId: string;
  lensId: string | null;
  customFocalLengthMm: number;
  useCustomLens: boolean;
  ringIds: string[];
  manualParams: ManualParams;
  inputs: VisionSystemInputs;
}
