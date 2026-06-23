import type { CognexCamera } from "@/lib/types";
import { formatNumber } from "@/lib/optics";

interface CameraSpecsPanelProps {
  camera: CognexCamera;
}

export function CameraSpecsPanel({ camera }: CameraSpecsPanelProps) {
  const mp =
    (camera.resolutionWidth * camera.resolutionHeight) / 1_000_000;

  const rows: [string, string][] = [
    ["Série", camera.series],
    ["Modèle", camera.model],
    ["Format capteur", camera.sensorFormat],
    [
      "Taille capteur",
      `${formatNumber(camera.sensorWidthMm, 2)} × ${formatNumber(camera.sensorHeightMm, 2)} mm`,
    ],
    ["Diagonale", `${formatNumber(camera.sensorDiagonalMm, 2)} mm`],
    [
      "Résolution",
      `${camera.resolutionWidth} × ${camera.resolutionHeight} px (${formatNumber(mp, 2)} MP)`,
    ],
    [
      "Taille pixel capteur",
      camera.pixelSizeUmY !== undefined &&
      Math.abs(camera.pixelSizeUmY - camera.pixelSizeUm) > 0.001
        ? `${camera.pixelSizeUm} × ${camera.pixelSizeUmY} µm`
        : `${camera.pixelSizeUm} µm`,
    ],
    ["FPS max", `${camera.maxFps} fps`],
    [
      "Obturateur",
      camera.shutterType === "global" ? "Global shutter" : "Rolling shutter",
    ],
    ["Monture", camera.lensMount],
    ["Couleur", camera.color],
    ["Profondeur bits", `${camera.bitDepth}-bit`],
  ];

  return (
    <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-4">
      <h2 className="mb-3 flex items-center justify-between text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
        <span>Spécifications caméra</span>
        {camera.isCustom && (
          <span className="rounded bg-[var(--accent)]/20 px-2 py-0.5 text-[10px] font-medium normal-case text-[var(--accent)]">
            Personnalisée
          </span>
        )}
      </h2>
      <dl className="space-y-2">
        {rows.map(([key, val]) => (
          <div key={key} className="flex justify-between gap-4 text-sm">
            <dt className="text-[var(--muted)]">{key}</dt>
            <dd className="text-right font-medium">{val}</dd>
          </div>
        ))}
      </dl>
      {camera.notes && (
        <p className="mt-3 border-t border-[var(--card-border)] pt-3 text-xs text-[var(--muted)]">
          {camera.notes}
        </p>
      )}
    </div>
  );
}
