import type { CognexLens } from "@/lib/types";

/** Catalogue d'objectifs Cognex et compatibles C-Mount */
export const COGNEX_LENSES: CognexLens[] = [
  // Série LFC — jusqu'à 2.3 MP
  { id: "lfc-9f1b", partNumber: "LFC-9F1B", name: "9 mm f/1.4–f/16", focalLengthMm: 9, mount: "C-Mount", maxResolutionMp: 2.3, minAperture: 1.4, maxAperture: 16, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },
  { id: "lfc-12.5f", partNumber: "LFC-12.5F", name: "12.5 mm f/1.4 close focus", focalLengthMm: 12.5, mount: "C-Mount", maxResolutionMp: 2.3, minAperture: 1.4, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },
  { id: "lfc-16f1", partNumber: "LFC-16F1", name: "16 mm f/1.4–f/16", focalLengthMm: 16, mount: "C-Mount", maxResolutionMp: 2.3, minAperture: 1.4, maxAperture: 16, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },
  { id: "lfc-25f1", partNumber: "LFC-25F1", name: "25 mm f/1.4–f/22", focalLengthMm: 25, mount: "C-Mount", maxResolutionMp: 2.3, minAperture: 1.4, maxAperture: 22, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },
  { id: "lfc-35f1", partNumber: "LFC-35F1", name: "35 mm f/1.6–f/22", focalLengthMm: 35, mount: "C-Mount", maxResolutionMp: 2.3, minAperture: 1.6, maxAperture: 22, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },
  { id: "lfc-50f1", partNumber: "LFC-50F1", name: "50 mm f/2.3–f/22", focalLengthMm: 50, mount: "C-Mount", maxResolutionMp: 2.3, minAperture: 2.3, maxAperture: 22, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },

  // Série LMC — 5 MP et plus
  { id: "lmc-m0824", partNumber: "LMC-ML-M0824-MP5", name: "8 mm f/2.4–f/16 (5 MP)", focalLengthMm: 8, mount: "C-Mount", maxResolutionMp: 5, minAperture: 2.4, maxAperture: 16, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },
  { id: "lmc-m1224", partNumber: "LMC-ML-M1224-MP5", name: "12.5 mm f/2.4–f/16 (5 MP)", focalLengthMm: 12.5, mount: "C-Mount", maxResolutionMp: 5, minAperture: 2.4, maxAperture: 16, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },
  { id: "lmc-m1616", partNumber: "LMC-ML-M1616UR", name: "16 mm f/1.6–f/16 (5 MP)", focalLengthMm: 16, mount: "C-Mount", maxResolutionMp: 5, minAperture: 1.6, maxAperture: 16, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },
  { id: "lmc-m2516", partNumber: "LMC-ML-M2516UR", name: "25 mm f/1.6–f/16 (5 MP)", focalLengthMm: 25, mount: "C-Mount", maxResolutionMp: 5, minAperture: 1.6, maxAperture: 16, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },
  { id: "lmc-m3520", partNumber: "LMC-ML-M3520UR", name: "35 mm f/2.0–f/16 (5 MP)", focalLengthMm: 35, mount: "C-Mount", maxResolutionMp: 5, minAperture: 2.0, maxAperture: 16, manufacturer: "Cognex", compatibleMounts: ["C-Mount"] },

  // Objectifs intégrés In-Sight 2800
  { id: "int-6.2", partNumber: "INT-6.2", name: "6.2 mm intégré (2800)", focalLengthMm: 6.2, mount: "Integrated", maxResolutionMp: 2, manufacturer: "Cognex", compatibleMounts: ["Integrated"] },
  { id: "int-8", partNumber: "INT-8", name: "8 mm intégré (2800)", focalLengthMm: 8, mount: "Integrated", maxResolutionMp: 2, manufacturer: "Cognex", compatibleMounts: ["Integrated"] },
  { id: "int-12", partNumber: "INT-12", name: "12 mm intégré (2800)", focalLengthMm: 12, mount: "Integrated", maxResolutionMp: 2, manufacturer: "Cognex", compatibleMounts: ["Integrated"] },
  { id: "int-16", partNumber: "INT-16", name: "16 mm intégré (2800)", focalLengthMm: 16, mount: "Integrated", maxResolutionMp: 2, manufacturer: "Cognex", compatibleMounts: ["Integrated"] },

  // Objectifs génériques courants
  { id: "gen-6", partNumber: "CUSTOM", name: "6 mm (générique)", focalLengthMm: 6, mount: "C-Mount", maxResolutionMp: 12, manufacturer: "Third-party", compatibleMounts: ["C-Mount"] },
  { id: "gen-12", partNumber: "CUSTOM", name: "12 mm (générique)", focalLengthMm: 12, mount: "C-Mount", maxResolutionMp: 12, manufacturer: "Third-party", compatibleMounts: ["C-Mount"] },
  { id: "gen-25", partNumber: "CUSTOM", name: "25 mm (générique)", focalLengthMm: 25, mount: "C-Mount", maxResolutionMp: 12, manufacturer: "Third-party", compatibleMounts: ["C-Mount"] },
  { id: "gen-50", partNumber: "CUSTOM", name: "50 mm (générique)", focalLengthMm: 50, mount: "C-Mount", maxResolutionMp: 12, manufacturer: "Third-party", compatibleMounts: ["C-Mount"] },
  { id: "gen-75", partNumber: "CUSTOM", name: "75 mm (générique)", focalLengthMm: 75, mount: "C-Mount", maxResolutionMp: 12, manufacturer: "Third-party", compatibleMounts: ["C-Mount"] },
];

export function getLensById(id: string): CognexLens | undefined {
  return COGNEX_LENSES.find((l) => l.id === id);
}

export function getCompatibleLenses(mount: string, resolutionMp: number): CognexLens[] {
  return COGNEX_LENSES.filter(
    (l) =>
      l.compatibleMounts.includes(mount as CognexLens["mount"]) &&
      l.maxResolutionMp >= resolutionMp,
  );
}
