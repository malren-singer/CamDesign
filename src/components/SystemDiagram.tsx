import type { CognexCamera } from "@/lib/types";
import { formatNumber } from "@/lib/optics";

interface SystemDiagramProps {
  camera: CognexCamera;
  workingDistanceMm: number;
  fovHorizontalMm: number;
  fovVerticalMm: number;
  focalLengthMm: number;
  extensionMm: number;
  umPerPixel: number;
}

/** Longueur fixe du vecteur WD en pixels SVG — indépendante de la valeur WD */
const WD_VECTOR_PX = 155;
const AXIS_Y = 115;
const FOV_MAX_VISUAL_PX = 72;

export function SystemDiagram({
  camera,
  workingDistanceMm,
  fovHorizontalMm,
  fovVerticalMm,
  focalLengthMm,
  extensionMm,
  umPerPixel,
}: SystemDiagramProps) {
  const camW = 58;
  const camH = 36;
  const camX = 22;
  const camY = AXIS_Y - camH / 2;

  const extVisualPx = extensionMm > 0 ? 10 : 0;
  const lensW = 18;
  const lensX = camX + camW + extVisualPx;
  const lensExitX = lensX + lensW;

  const wdStartX = lensExitX;
  const wdEndX = wdStartX + WD_VECTOR_PX;
  const fovPlaneX = wdEndX;

  const fovH = Math.max(
    12,
    Math.min(FOV_MAX_VISUAL_PX, (fovVerticalMm / 200) * FOV_MAX_VISUAL_PX),
  );
  const fovTop = AXIS_Y - fovH / 2;
  const fovBottom = AXIS_Y + fovH / 2;
  const dimY = AXIS_Y + 30;

  return (
    <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-4">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          Schéma optique (vue de profil)
        </h2>
        <p className="text-sm font-semibold text-[var(--success)]">
          Résolution : {formatNumber(umPerPixel, 2)} µm/px
        </p>
      </div>
      <svg
        viewBox="0 0 420 230"
        className="w-full"
        aria-label="Schéma du système de vision"
      >
        <defs>
          <marker
            id="wd-arrow"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <path d="M0,0 L7,3.5 L0,7" fill="var(--foreground)" />
          </marker>
        </defs>

        {/* Rayons optiques → sommets du FOV */}
        <line
          x1={lensExitX}
          y1={AXIS_Y}
          x2={fovPlaneX}
          y2={fovTop}
          stroke="var(--accent-dim)"
          strokeWidth="1.2"
          opacity="0.75"
        />
        <line
          x1={lensExitX}
          y1={AXIS_Y}
          x2={fovPlaneX}
          y2={fovBottom}
          stroke="var(--accent-dim)"
          strokeWidth="1.2"
          opacity="0.75"
        />

        {/* Plan objet / FOV — perpendiculaire au vecteur WD, aligné sur son extrémité */}
        <line
          x1={fovPlaneX}
          y1={fovTop}
          x2={fovPlaneX}
          y2={fovBottom}
          stroke="var(--accent)"
          strokeWidth="2.5"
        />
        <rect
          x={fovPlaneX - 2}
          y={fovTop}
          width={4}
          height={fovH}
          fill="var(--accent)"
          fillOpacity="0.12"
        />
        <text
          x={fovPlaneX + 10}
          y={AXIS_Y - 6}
          fill="var(--muted)"
          fontSize="9"
        >
          FOV {formatNumber(fovHorizontalMm, 1)} × {formatNumber(fovVerticalMm, 1)} mm
        </text>
        <text
          x={fovPlaneX + 10}
          y={AXIS_Y + 8}
          fill="var(--success)"
          fontSize="9"
          fontWeight="600"
        >
          {formatNumber(umPerPixel, 2)} µm/px
        </text>

        {/* Repères d'alignement WD → FOV */}
        <line
          x1={wdStartX}
          y1={AXIS_Y}
          x2={wdStartX}
          y2={dimY}
          stroke="var(--foreground)"
          strokeWidth="1"
          opacity="0.4"
        />
        <line
          x1={fovPlaneX}
          y1={AXIS_Y}
          x2={fovPlaneX}
          y2={dimY}
          stroke="var(--foreground)"
          strokeWidth="1"
          opacity="0.4"
        />

        {/* Vecteur WD — longueur fixe, de l'objectif au plan FOV */}
        <line
          x1={wdStartX}
          y1={dimY}
          x2={wdEndX}
          y2={dimY}
          stroke="var(--foreground)"
          strokeWidth="1.5"
          markerEnd="url(#wd-arrow)"
        />
        <text
          x={(wdStartX + wdEndX) / 2}
          y={dimY + 16}
          textAnchor="middle"
          fill="var(--foreground)"
          fontSize="10"
          fontWeight="500"
        >
          WD {formatNumber(workingDistanceMm, 1)} mm
        </text>

        {/* Caméra — corps tourné 90° (horizontal) */}
        <rect
          x={camX}
          y={camY}
          width={camW}
          height={camH}
          rx="4"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="1.5"
        />
        <text
          x={camX + camW / 2}
          y={AXIS_Y + 4}
          textAnchor="middle"
          fill="var(--foreground)"
          fontSize="8"
        >
          Caméra
        </text>

        {/* Bague d'extension */}
        {extensionMm > 0 && (
          <>
            <rect
              x={camX + camW}
              y={AXIS_Y - 10}
              width={extVisualPx}
              height={20}
              fill="var(--warning)"
              fillOpacity="0.75"
            />
            <text
              x={camX + camW + extVisualPx / 2}
              y={AXIS_Y + 22}
              textAnchor="middle"
              fill="var(--warning)"
              fontSize="7"
            >
              {formatNumber(extensionMm, 0)} mm
            </text>
          </>
        )}

        {/* Objectif — trapèze tourné 180° (large côté caméra, étroit côté objet) */}
        <polygon
          points={`
            ${lensX},${AXIS_Y - 12}
            ${lensX},${AXIS_Y + 12}
            ${lensExitX},${AXIS_Y + 5}
            ${lensExitX},${AXIS_Y - 5}
          `}
          fill="var(--card-border)"
          stroke="var(--foreground)"
          strokeWidth="1.2"
        />
        <text
          x={lensX + lensW / 2}
          y={camY - 6}
          textAnchor="middle"
          fill="var(--muted)"
          fontSize="8"
        >
          {formatNumber(focalLengthMm, 1)} mm
        </text>
      </svg>
    </div>
  );
}
