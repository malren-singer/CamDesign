import type { ExtensionRing } from "@/lib/types";

/**
 * Bagues d'extension C-Mount — kit Cognex LNS-EXTUBE-00
 * et bagues standard du marché.
 * Les bagues augmentent la distance image et réduisent la distance de travail.
 */
export const EXTENSION_RINGS: ExtensionRing[] = [
  // Kit Cognex LNS-EXTUBE-00
  { id: "ext-0.5", partNumber: "LNS-EXTUBE-00 (0.5mm)", name: "0.5 mm", lengthMm: 0.5, manufacturer: "Cognex", kit: "LNS-EXTUBE-00" },
  { id: "ext-1", partNumber: "LNS-EXTUBE-00 (1mm)", name: "1 mm", lengthMm: 1, manufacturer: "Cognex", kit: "LNS-EXTUBE-00" },
  { id: "ext-5", partNumber: "LNS-EXTUBE-00 (5mm)", name: "5 mm", lengthMm: 5, manufacturer: "Cognex", kit: "LNS-EXTUBE-00" },
  { id: "ext-10", partNumber: "LNS-EXTUBE-00 (10mm)", name: "10 mm", lengthMm: 10, manufacturer: "Cognex", kit: "LNS-EXTUBE-00" },
  { id: "ext-20", partNumber: "LNS-EXTUBE-00 (20mm)", name: "20 mm", lengthMm: 20, manufacturer: "Cognex", kit: "LNS-EXTUBE-00" },
  { id: "ext-40", partNumber: "LNS-EXTUBE-00 (40mm)", name: "40 mm", lengthMm: 40, manufacturer: "Cognex", kit: "LNS-EXTUBE-00" },

  // Bagues standard supplémentaires
  { id: "ext-15", partNumber: "STD-15", name: "15 mm", lengthMm: 15, manufacturer: "Standard" },
  { id: "ext-2", partNumber: "STD-2", name: "2 mm", lengthMm: 2, manufacturer: "Standard" },
  { id: "ext-3", partNumber: "STD-3", name: "3 mm", lengthMm: 3, manufacturer: "Standard" },
];

export function getRingById(id: string): ExtensionRing | undefined {
  return EXTENSION_RINGS.find((r) => r.id === id);
}

export function getTotalExtensionLength(ringIds: string[]): number {
  return ringIds.reduce((sum, id) => {
    const ring = getRingById(id);
    return sum + (ring?.lengthMm ?? 0);
  }, 0);
}
