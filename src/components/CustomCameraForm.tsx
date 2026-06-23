"use client";

import { useState } from "react";
import type { CustomCameraDraft, LensMount, PixelShape } from "@/lib/types";
import { DEFAULT_CUSTOM_CAMERA } from "@/lib/types";
import {
  buildCustomCamera,
  reconcileCustomCameraDraft,
  type DraftChangeSource,
} from "@/lib/custom-equipment";

interface CustomCameraFormProps {
  onSave: (camera: ReturnType<typeof buildCustomCamera>) => void;
  onCancel: () => void;
}

const MOUNTS: LensMount[] = ["C-Mount", "M12", "F-Mount", "Integrated"];

export function CustomCameraForm({ onSave, onCancel }: CustomCameraFormProps) {
  const [draft, setDraft] = useState<CustomCameraDraft>(DEFAULT_CUSTOM_CAMERA);

  const patch = (source: DraftChangeSource, partial: Partial<CustomCameraDraft>) => {
    setDraft((prev) =>
      reconcileCustomCameraDraft({ ...prev, ...partial }, source),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    onSave(buildCustomCamera(draft));
  };

  const inputClass =
    "mt-1 w-full rounded-lg border border-[var(--card-border)] bg-[var(--background)] px-3 py-1.5 text-sm";

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 space-y-3 border-t border-[var(--card-border)] pt-3"
    >
      <p className="text-xs font-medium text-[var(--accent)]">
        Nouvelle caméra personnalisée
      </p>

      <label className="block text-xs text-[var(--muted)]">
        Nom
        <input
          type="text"
          value={draft.name}
          onChange={(e) => patch("other", { name: e.target.value })}
          className={inputClass}
          required
        />
      </label>

      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs text-[var(--muted)]">
          Mégapixels (MP)
          <input
            type="number"
            min={0.01}
            step={0.01}
            value={draft.megapixels}
            onChange={(e) =>
              patch("megapixels", {
                megapixels: parseFloat(e.target.value) || 0,
              })
            }
            className={inputClass}
          />
        </label>
        <label className="block text-xs text-[var(--muted)]">
          Diagonale capteur (mm)
          <input
            type="number"
            min={0.1}
            step={0.01}
            value={draft.sensorDiagonalMm}
            onChange={(e) =>
              patch("sensorDiagonalMm", {
                sensorDiagonalMm: parseFloat(e.target.value) || 0,
              })
            }
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <input
          type="checkbox"
          checked={draft.autoResolutionFromMp}
          onChange={(e) =>
            patch("autoResolutionFromMp", {
              autoResolutionFromMp: e.target.checked,
            })
          }
          className="accent-[var(--accent)]"
        />
        Calculer la résolution (px) depuis les MP
      </label>

      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs text-[var(--muted)]">
          Résolution H (px)
          <input
            type="number"
            min={1}
            value={draft.resolutionWidth}
            disabled={draft.autoResolutionFromMp}
            onChange={(e) =>
              patch("resolutionWidth", {
                resolutionWidth: parseInt(e.target.value, 10) || 0,
              })
            }
            className={inputClass}
          />
        </label>
        <label className="block text-xs text-[var(--muted)]">
          Résolution V (px)
          <input
            type="number"
            min={1}
            value={draft.resolutionHeight}
            disabled={draft.autoResolutionFromMp}
            onChange={(e) =>
              patch("resolutionHeight", {
                resolutionHeight: parseInt(e.target.value, 10) || 0,
              })
            }
            className={inputClass}
          />
        </label>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs text-[var(--muted)]">Taille du pixel</legend>
        <div className="flex gap-3 text-xs">
          {(["square", "rectangular"] as PixelShape[]).map((shape) => (
            <label key={shape} className="flex cursor-pointer items-center gap-1.5">
              <input
                type="radio"
                name="pixelShape"
                checked={draft.pixelShape === shape}
                onChange={() => patch("pixelShape", { pixelShape: shape })}
                className="accent-[var(--accent)]"
              />
              {shape === "square" ? "Carré" : "Rectangulaire (X × Y)"}
            </label>
          ))}
        </div>
        {draft.pixelShape === "square" ? (
          <label className="block text-xs text-[var(--muted)]">
            Pixel (µm)
            <input
              type="number"
              min={0.1}
              step={0.01}
              value={draft.pixelSizeUm}
              onChange={(e) =>
                patch("pixelSizeUm", {
                  pixelSizeUm: parseFloat(e.target.value) || 0,
                })
              }
              className={inputClass}
            />
          </label>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-xs text-[var(--muted)]">
              Pixel X (µm)
              <input
                type="number"
                min={0.1}
                step={0.01}
                value={draft.pixelSizeUm}
                onChange={(e) =>
                  patch("pixelSizeUm", {
                    pixelSizeUm: parseFloat(e.target.value) || 0,
                  })
                }
                className={inputClass}
              />
            </label>
            <label className="block text-xs text-[var(--muted)]">
              Pixel Y (µm)
              <input
                type="number"
                min={0.1}
                step={0.01}
                value={draft.pixelSizeUmY}
                onChange={(e) =>
                  patch("pixelSizeUmY", {
                    pixelSizeUmY: parseFloat(e.target.value) || 0,
                  })
                }
                className={inputClass}
              />
            </label>
          </div>
        )}
      </fieldset>

      <label className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <input
          type="checkbox"
          checked={draft.autoSensorFromDiagonal}
          onChange={(e) =>
            patch("autoSensorFromDiagonal", {
              autoSensorFromDiagonal: e.target.checked,
            })
          }
          className="accent-[var(--accent)]"
        />
        Calculer L × H capteur depuis la diagonale
      </label>

      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs text-[var(--muted)]">
          Capteur L (mm)
          <input
            type="number"
            min={0.1}
            step={0.01}
            value={draft.sensorWidthMm}
            disabled={draft.autoSensorFromDiagonal}
            onChange={(e) =>
              patch("sensorWidthMm", {
                sensorWidthMm: parseFloat(e.target.value) || 0,
              })
            }
            className={inputClass}
          />
        </label>
        <label className="block text-xs text-[var(--muted)]">
          Capteur H (mm)
          <input
            type="number"
            min={0.1}
            step={0.01}
            value={draft.sensorHeightMm}
            disabled={draft.autoSensorFromDiagonal}
            onChange={(e) =>
              patch("sensorHeightMm", {
                sensorHeightMm: parseFloat(e.target.value) || 0,
              })
            }
            className={inputClass}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs text-[var(--muted)]">
          Monture
          <select
            value={draft.lensMount}
            onChange={(e) =>
              patch("other", { lensMount: e.target.value as LensMount })
            }
            className={inputClass}
          >
            {MOUNTS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs text-[var(--muted)]">
          FPS max
          <input
            type="number"
            min={1}
            value={draft.maxFps}
            onChange={(e) =>
              patch("other", { maxFps: parseInt(e.target.value, 10) || 1 })
            }
            className={inputClass}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs text-[var(--muted)]">
          Obturateur
          <select
            value={draft.shutterType}
            onChange={(e) =>
              patch("other", {
                shutterType: e.target.value as "global" | "rolling",
              })
            }
            className={inputClass}
          >
            <option value="global">Global</option>
            <option value="rolling">Rolling</option>
          </select>
        </label>
        <label className="block text-xs text-[var(--muted)]">
          Couleur
          <select
            value={draft.color}
            onChange={(e) =>
              patch("other", {
                color: e.target.value as CustomCameraDraft["color"],
              })
            }
            className={inputClass}
          >
            <option value="mono">Monochrome</option>
            <option value="color">Couleur</option>
            <option value="both">Mono / Couleur</option>
          </select>
        </label>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Créer la caméra
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-[var(--card-border)] px-3 py-2 text-sm hover:border-[var(--muted)]"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
