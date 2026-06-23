"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CustomCameraForm } from "@/components/CustomCameraForm";
import { CustomLensForm } from "@/components/CustomLensForm";
import {
  EXTENSION_RINGS,
  getTotalExtensionLength,
} from "@/data/extension-rings";
import { useCustomEquipment } from "@/hooks/useCustomEquipment";
import {
  findCameraById,
  findLensById,
  getAllCameraSeries,
  getCamerasForSeries,
  getCompatibleLensesAll,
  isCustomLens,
  lensMeetsResolution,
  splitLensesByOrigin,
} from "@/lib/equipment";
import { computeVisionSystem, formatNumber } from "@/lib/optics";
import {
  CUSTOM_CAMERA_SERIES,
  DEFAULT_MANUAL_PARAMS,
  type CognexCamera,
  type CognexLens,
  type ManualParams,
  type SystemParam,
} from "@/lib/types";
import { CameraSpecsPanel } from "@/components/CameraSpecsPanel";
import { ParameterField } from "@/components/ParameterField";
import { ResultsPanel } from "@/components/ResultsPanel";
import { SystemDiagram } from "@/components/SystemDiagram";

const DEFAULT_CAMERA_ID = "is3803m";
const DEFAULT_FOCAL = 16;
const DEFAULT_WD = 300;

const PARAM_CONFIG: {
  key: SystemParam;
  label: string;
  unit: string;
  decimals: number;
}[] = [
  { key: "workingDistance", label: "Distance de travail", unit: "mm", decimals: 1 },
  { key: "focalLength", label: "Distance focale", unit: "mm", decimals: 1 },
  { key: "fovHorizontal", label: "Champ de vue horizontal", unit: "mm", decimals: 2 },
  { key: "fovVertical", label: "Champ de vue vertical", unit: "mm", decimals: 2 },
  { key: "umPerPixel", label: "Taille de pixel équivalente", unit: "µm/px", decimals: 2 },
  { key: "magnification", label: "Grossissement optique", unit: "×", decimals: 4 },
];

function countManual(manual: ManualParams): number {
  return Object.values(manual).filter(Boolean).length;
}

export function VisionDesigner() {
  const {
    customCameras,
    customLenses,
    addCamera,
    addLens,
    removeCamera,
    removeLens,
  } = useCustomEquipment();

  const [cameraId, setCameraId] = useState(DEFAULT_CAMERA_ID);
  const [seriesFilter, setSeriesFilter] = useState("In-Sight 3800");
  const [lensId, setLensId] = useState<string | null>("lmc-m1616");
  const [showCameraForm, setShowCameraForm] = useState(false);
  const [showLensForm, setShowLensForm] = useState(false);
  const [ringIds, setRingIds] = useState<string[]>([]);
  const [manualParams, setManualParams] = useState<ManualParams>(DEFAULT_MANUAL_PARAMS);
  const [fNumber, setFNumber] = useState(8);

  const [workingDistance, setWorkingDistance] = useState(DEFAULT_WD);
  const [focalLength, setFocalLength] = useState(DEFAULT_FOCAL);
  const [fovH, setFovH] = useState(100);
  const [fovV, setFovV] = useState(75);
  const [umPerPixel, setUmPerPixel] = useState(50);
  const [magnification, setMagnification] = useState(0.07);

  const cameraSeries = useMemo(
    () => getAllCameraSeries(customCameras),
    [customCameras],
  );

  const camera = useMemo(
    () => findCameraById(cameraId, customCameras) ?? findCameraById(DEFAULT_CAMERA_ID, [])!,
    [cameraId, customCameras],
  );

  const resolutionMp =
    (camera.resolutionWidth * camera.resolutionHeight) / 1_000_000;

  const compatibleLenses = useMemo(
    () => getCompatibleLensesAll(camera.lensMount, resolutionMp, customLenses),
    [camera, resolutionMp, customLenses],
  );

  const { catalog: catalogLenses, custom: customLensesFiltered } = useMemo(
    () => splitLensesByOrigin(compatibleLenses),
    [compatibleLenses],
  );

  const selectedLens = lensId ? findLensById(lensId, customLenses) : undefined;
  const lensFocal = selectedLens?.focalLengthMm ?? DEFAULT_FOCAL;

  useEffect(() => {
    if (!lensId) {
      if (compatibleLenses.length > 0) {
        setLensId(compatibleLenses[0].id);
      }
      return;
    }
    if (!compatibleLenses.some((l) => l.id === lensId)) {
      setLensId(compatibleLenses[0]?.id ?? null);
    }
  }, [compatibleLenses, lensId]);

  const extensionMm = getTotalExtensionLength(ringIds);

  const results = useMemo(
    () =>
      computeVisionSystem(
        camera,
        lensFocal,
        extensionMm,
        manualParams,
        {
          workingDistanceMm: workingDistance,
          focalLengthMm: focalLength,
          fovHorizontalMm: fovH,
          fovVerticalMm: fovV,
          umPerPixel,
          magnification,
          extensionTotalMm: extensionMm,
        },
        fNumber,
      ),
    [
      camera,
      lensFocal,
      extensionMm,
      manualParams,
      workingDistance,
      focalLength,
      fovH,
      fovV,
      umPerPixel,
      magnification,
      fNumber,
    ],
  );

  const getResultValue = useCallback(
    (key: SystemParam): number => {
      switch (key) {
        case "workingDistance":
          return results.workingDistanceMm;
        case "focalLength":
          return results.focalLengthMm;
        case "fovHorizontal":
          return results.fovHorizontalMm;
        case "fovVertical":
          return results.fovVerticalMm;
        case "umPerPixel":
          return results.umPerPixel;
        case "magnification":
          return results.magnification;
        default: {
          const _exhaustive: never = key;
          return _exhaustive;
        }
      }
    },
    [results],
  );

  const getManualValue = useCallback(
    (key: SystemParam): number => {
      switch (key) {
        case "workingDistance":
          return workingDistance;
        case "focalLength":
          return focalLength;
        case "fovHorizontal":
          return fovH;
        case "fovVertical":
          return fovV;
        case "umPerPixel":
          return umPerPixel;
        case "magnification":
          return magnification;
        default: {
          const _exhaustive: never = key;
          return _exhaustive;
        }
      }
    },
    [workingDistance, focalLength, fovH, fovV, umPerPixel, magnification],
  );

  const setManualValue = useCallback((key: SystemParam, value: number) => {
    switch (key) {
      case "workingDistance":
        setWorkingDistance(value);
        break;
      case "focalLength":
        setFocalLength(value);
        break;
      case "fovHorizontal":
        setFovH(value);
        break;
      case "fovVertical":
        setFovV(value);
        break;
      case "umPerPixel":
        setUmPerPixel(value);
        break;
      case "magnification":
        setMagnification(value);
        break;
      default: {
        const _exhaustive: never = key;
        return _exhaustive;
      }
    }
  }, []);

  const syncFromResults = useCallback(
    (key: SystemParam) => {
      setManualValue(key, getResultValue(key));
    },
    [getResultValue, setManualValue],
  );

  const toggleManual = useCallback(
    (key: SystemParam, checked: boolean) => {
      if (!checked && countManual(manualParams) <= 1) return;

      if (checked) {
        syncFromResults(key);
      }

      setManualParams((prev) => ({ ...prev, [key]: checked }));
    },
    [manualParams, syncFromResults],
  );

  const toggleRing = (id: string) => {
    setRingIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
    );
  };

  const filteredCameras = getCamerasForSeries(seriesFilter, customCameras);

  const handleCreateCamera = (cam: CognexCamera) => {
    const id = addCamera(cam);
    setSeriesFilter(CUSTOM_CAMERA_SERIES);
    setCameraId(id);
    setShowCameraForm(false);
  };

  const handleCreateLens = (lens: CognexLens) => {
    const id = addLens(lens);
    setLensId(id);
    setShowLensForm(false);
  };

  const handleDeleteCamera = () => {
    if (!camera.isCustom) return;
    removeCamera(camera.id);
    setCameraId(DEFAULT_CAMERA_ID);
    setSeriesFilter("In-Sight 3800");
  };

  const handleDeleteLens = () => {
    if (!selectedLens?.isCustom) return;
    removeLens(selectedLens.id);
    setLensId("lmc-m1616");
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--card-border)] bg-[var(--card)] px-6 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--accent)]">
              CamDesign
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Concepteur de système de vision industrielle
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">
              Cochez les paramètres que vous fixez manuellement. Les autres
              sont calculés automatiquement à partir de la caméra, de
              l&apos;objectif et des bagues.
            </p>
          </div>
          <a
            href="https://lensadvisor.cognex.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[var(--accent)] hover:underline"
          >
            Référence : Cognex Lens Advisor →
          </a>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 p-6 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-3">
          <Panel title="Caméra">
            <label className="block text-xs text-[var(--muted)]">
              Série
              <select
                value={seriesFilter}
                onChange={(e) => {
                  const series = e.target.value;
                  setSeriesFilter(series);
                  const first = getCamerasForSeries(series, customCameras)[0];
                  if (first) setCameraId(first.id);
                }}
                className="mt-1 w-full rounded-lg border border-[var(--card-border)] bg-[var(--background)] px-3 py-2 text-sm"
              >
                {cameraSeries.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-3 block text-xs text-[var(--muted)]">
              Modèle ({filteredCameras.length} modèle{filteredCameras.length > 1 ? "s" : ""})
              <select
                value={cameraId}
                onChange={(e) => setCameraId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--card-border)] bg-[var(--background)] px-3 py-2 text-sm"
              >
                {filteredCameras.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.isCustom ? "★ " : ""}
                    {c.fullName} — {c.resolutionWidth}×{c.resolutionHeight}
                  </option>
                ))}
              </select>
            </label>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setShowCameraForm((v) => !v)}
                className="flex-1 rounded-lg border border-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent)]/10"
              >
                {showCameraForm ? "Masquer le formulaire" : "+ Caméra personnalisée"}
              </button>
              {camera.isCustom && (
                <button
                  type="button"
                  onClick={handleDeleteCamera}
                  className="rounded-lg border border-red-500/50 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
                  title="Supprimer cette caméra"
                >
                  Suppr.
                </button>
              )}
            </div>

            {showCameraForm && (
              <CustomCameraForm
                onSave={handleCreateCamera}
                onCancel={() => setShowCameraForm(false)}
              />
            )}
          </Panel>

          <Panel title="Objectif">
            <label className="block text-xs text-[var(--muted)]">
              Objectif
              <select
                value={
                  compatibleLenses.some((l) => l.id === lensId)
                    ? (lensId ?? "")
                    : (compatibleLenses[0]?.id ?? "")
                }
                onChange={(e) => setLensId(e.target.value || null)}
                className="mt-1 w-full rounded-lg border border-[var(--card-border)] bg-[var(--background)] px-3 py-2 text-sm"
              >
                {compatibleLenses.length === 0 ? (
                  <option value="">
                    Aucun objectif {camera.lensMount} — créez-en un ci-dessous
                  </option>
                ) : (
                  <>
                    {catalogLenses.length > 0 && (
                      <optgroup label="Catalogue Cognex">
                        {catalogLenses.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name} ({l.partNumber})
                            {!lensMeetsResolution(l, resolutionMp)
                              ? " — résolution limitée"
                              : ""}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {customLensesFiltered.length > 0 && (
                      <optgroup label="Objectifs personnalisés">
                        {customLensesFiltered.map((l) => (
                          <option key={l.id} value={l.id}>
                            ★ {l.name} ({l.partNumber})
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </>
                )}
              </select>
            </label>

            {compatibleLenses.length === 0 && (
              <p className="mt-2 text-xs text-[var(--warning)]">
                Aucun objectif compatible avec la monture {camera.lensMount}.
                Créez un objectif personnalisé avec la même monture.
              </p>
            )}

            {selectedLens &&
              !lensMeetsResolution(selectedLens, resolutionMp) &&
              !isCustomLens(selectedLens) && (
                <p className="mt-2 text-xs text-[var(--warning)]">
                  Résolution caméra ({formatNumber(resolutionMp, 1)} MP) supérieure
                  à la résolution max de cet objectif ({selectedLens.maxResolutionMp} MP).
                </p>
              )}

            {selectedLens && (
              <p className="mt-2 text-xs text-[var(--muted)]">
                Focale : <strong className="text-[var(--foreground)]">{formatNumber(selectedLens.focalLengthMm, 1)} mm</strong>
                {selectedLens.isCustom && (
                  <span className="ml-2 text-[var(--accent)]">(personnalisé)</span>
                )}
              </p>
            )}

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setShowLensForm((v) => !v)}
                className="flex-1 rounded-lg border border-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent)]/10"
              >
                {showLensForm ? "Masquer le formulaire" : "+ Objectif personnalisé"}
              </button>
              {selectedLens?.isCustom && (
                <button
                  type="button"
                  onClick={handleDeleteLens}
                  className="rounded-lg border border-red-500/50 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
                  title="Supprimer cet objectif"
                >
                  Suppr.
                </button>
              )}
            </div>

            {showLensForm && (
              <CustomLensForm
                onSave={handleCreateLens}
                onCancel={() => setShowLensForm(false)}
                defaultMount={camera.lensMount === "Integrated" ? "Integrated" : camera.lensMount}
                minResolutionMp={resolutionMp}
              />
            )}
          </Panel>

          <Panel title="Bagues d'extension C-Mount">
            <p className="mb-2 text-xs text-[var(--muted)]">
              Kit Cognex LNS-EXTUBE-00 et bagues standard. Total :{" "}
              <strong className="text-[var(--foreground)]">
                {formatNumber(extensionMm, 1)} mm
              </strong>
            </p>
            <div className="flex flex-wrap gap-2">
              {EXTENSION_RINGS.map((ring) => {
                const active = ringIds.includes(ring.id);
                return (
                  <button
                    key={ring.id}
                    type="button"
                    onClick={() => toggleRing(ring.id)}
                    title={ring.partNumber}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--card-border)] bg-[var(--background)] hover:border-[var(--accent)]"
                    }`}
                  >
                    {ring.name}
                  </button>
                );
              })}
            </div>
            {extensionMm > 0 && (
              <p className="mt-2 text-xs text-[var(--warning)]">
                Les bagues réduisent la distance de travail et augmentent le
                grossissement (M = 1 + B/f).
              </p>
            )}
          </Panel>

          <label className="block text-xs text-[var(--muted)]">
            Ouverture (f/#) — pour profondeur de champ
            <input
              type="number"
              min={1}
              max={22}
              step={0.1}
              value={fNumber}
              onChange={(e) => setFNumber(parseFloat(e.target.value) || 8)}
              className="mt-1 w-full rounded-lg border border-[var(--card-border)] bg-[var(--card)] px-3 py-2 text-sm"
            />
          </label>
        </section>

        <section className="space-y-4 lg:col-span-5">
          <Panel title="Paramètres du système">
            <p className="mb-4 text-xs text-[var(--muted)]">
              Cochez les paramètres à saisir manuellement. Les cases
              décochées sont recalculées automatiquement (
              {countManual(manualParams)} saisie
              {countManual(manualParams) > 1 ? "s" : ""}, {6 - countManual(manualParams)}{" "}
              calculé{6 - countManual(manualParams) > 1 ? "s" : ""}).
            </p>

            {results.warning && (
              <p className="mb-4 rounded-lg border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-3 py-2 text-xs text-[var(--warning)]">
                {results.warning}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {PARAM_CONFIG.map(({ key, label, unit, decimals }) => (
                <ParameterField
                  key={key}
                  label={label}
                  unit={unit}
                  decimals={decimals}
                  value={
                    manualParams[key]
                      ? getManualValue(key)
                      : getResultValue(key)
                  }
                  isManual={manualParams[key]}
                  onToggleManual={(checked) => toggleManual(key, checked)}
                  onChange={(v) => setManualValue(key, v)}
                />
              ))}
            </div>
          </Panel>

          <SystemDiagram
            camera={camera}
            workingDistanceMm={results.workingDistanceMm}
            fovHorizontalMm={results.fovHorizontalMm}
            fovVerticalMm={results.fovVerticalMm}
            focalLengthMm={results.focalLengthMm}
            extensionMm={extensionMm}
            umPerPixel={results.umPerPixel}
          />
        </section>

        <section className="space-y-4 lg:col-span-4">
          <CameraSpecsPanel camera={camera} />
          <ResultsPanel results={results} camera={camera} fNumber={fNumber} />
        </section>
      </main>
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[var(--card-border)] bg-[var(--card)] p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
        {title}
      </h2>
      {children}
    </div>
  );
}
