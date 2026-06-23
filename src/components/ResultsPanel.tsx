import type { CognexCamera, VisionSystemResults } from "@/lib/types";
import { formatNumber } from "@/lib/optics";

interface ResultsPanelProps {
  results: VisionSystemResults;
  camera: CognexCamera;
  fNumber: number;
}

export function ResultsPanel({ results, camera, fNumber }: ResultsPanelProps) {
  const rows: [string, string, string?][] = [
    [
      "Résolution calculée",
      `${formatNumber(results.umPerPixel, 2)} µm/px`,
      "Taille de pixel équivalente sur le plan objet",
    ],
    [
      "FOV angulaire H",
      `${formatNumber(results.angularFovHorizontalDeg, 1)}°`,
    ],
    [
      "FOV angulaire V",
      `${formatNumber(results.angularFovVerticalDeg, 1)}°`,
    ],
    [
      "Résolution spatiale H",
      `${formatNumber(results.pixelsPerMmHorizontal, 2)} px/mm`,
    ],
    [
      "Résolution spatiale V",
      `${formatNumber(results.pixelsPerMmVertical, 2)} px/mm`,
    ],
    [
      "Défaut min. détectable (3 px)",
      `${formatNumber(results.minFeatureDetectableUm, 1)} µm`,
    ],
    [
      "Grossissement bagues",
      `${formatNumber(
        results.extensionTotalMm > 0
          ? 1 + results.extensionTotalMm / results.focalLengthMm
          : 1,
        3,
      )}×`,
    ],
    [
      "Focale effective (avec bagues)",
      `${formatNumber(results.effectiveFocalLengthMm, 2)} mm`,
    ],
    [
      "Extension totale",
      `${formatNumber(results.extensionTotalMm, 1)} mm`,
    ],
    [
      "Profondeur de champ (approx.)",
      results.depthOfFieldApproxMm !== null
        ? `${formatNumber(results.depthOfFieldApproxMm, 1)} mm @ f/${fNumber}`
        : "—",
    ],
    [
      "Ratio capteur / FOV",
      `${formatNumber(camera.sensorWidthMm / results.fovHorizontalMm, 4)}×`,
    ],
  ];

  return (
    <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
        Résultats calculés
      </h2>
      <dl className="space-y-2">
        {rows.map(([key, val, hint]) => (
          <div key={key} className="flex justify-between gap-4 text-sm">
            <dt className="text-[var(--muted)]" title={hint}>
              {key}
            </dt>
            <dd className="text-right font-medium text-[var(--success)]">
              {val}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 rounded-lg bg-[var(--background)] p-3 text-xs text-[var(--muted)]">
        <p className="font-medium text-[var(--foreground)]">Formules</p>
        <p className="mt-1">
          FOV = (capteur × WD) / (f × M) avec M = 1 + B/f
        </p>
        <p>µm/px = (FOV × 1000) / résolution</p>
        <p>f = (WD × capteur) / FOV − B</p>
      </div>
    </div>
  );
}
