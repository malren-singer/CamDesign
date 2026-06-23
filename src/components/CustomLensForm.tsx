"use client";

import { useState } from "react";
import type { CustomLensDraft, LensMount } from "@/lib/types";
import { DEFAULT_CUSTOM_LENS } from "@/lib/types";
import { buildCustomLens } from "@/lib/custom-equipment";

interface CustomLensFormProps {
  onSave: (lens: ReturnType<typeof buildCustomLens>) => void;
  onCancel: () => void;
  defaultMount?: LensMount;
  minResolutionMp?: number;
}

const MOUNTS: LensMount[] = ["C-Mount", "M12", "F-Mount", "Integrated"];

export function CustomLensForm({
  onSave,
  onCancel,
  defaultMount = "C-Mount",
  minResolutionMp = 1,
}: CustomLensFormProps) {
  const [draft, setDraft] = useState<CustomLensDraft>({
    ...DEFAULT_CUSTOM_LENS,
    mount: defaultMount,
    maxResolutionMp: Math.max(DEFAULT_CUSTOM_LENS.maxResolutionMp, minResolutionMp),
  });

  const update = <K extends keyof CustomLensDraft>(
    key: K,
    value: CustomLensDraft[K],
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    onSave(buildCustomLens(draft));
  };

  const inputClass =
    "mt-1 w-full rounded-lg border border-[var(--card-border)] bg-[var(--background)] px-3 py-1.5 text-sm";

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-3 border-t border-[var(--card-border)] pt-3">
      <p className="text-xs font-medium text-[var(--accent)]">Nouvel objectif personnalisé</p>

      <label className="block text-xs text-[var(--muted)]">
        Nom
        <input
          type="text"
          value={draft.name}
          onChange={(e) => update("name", e.target.value)}
          className={inputClass}
          required
        />
      </label>

      <label className="block text-xs text-[var(--muted)]">
        Référence / N° pièce
        <input
          type="text"
          value={draft.partNumber}
          onChange={(e) => update("partNumber", e.target.value)}
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-2 gap-2">
        <label className="block text-xs text-[var(--muted)]">
          Distance focale (mm)
          <input
            type="number"
            min={0.1}
            step={0.1}
            value={draft.focalLengthMm}
            onChange={(e) => update("focalLengthMm", parseFloat(e.target.value) || 0)}
            className={inputClass}
          />
        </label>
        <label className="block text-xs text-[var(--muted)]">
          Monture
          <select
            value={draft.mount}
            onChange={(e) => update("mount", e.target.value as LensMount)}
            className={inputClass}
          >
            {MOUNTS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <label className="block text-xs text-[var(--muted)]">
          Résol. max (MP)
          <input
            type="number"
            min={0.1}
            step={0.1}
            value={draft.maxResolutionMp}
            onChange={(e) => update("maxResolutionMp", parseFloat(e.target.value) || 1)}
            className={inputClass}
          />
        </label>
        <label className="block text-xs text-[var(--muted)]">
          Ouverture min
          <input
            type="number"
            min={0.5}
            step={0.1}
            value={draft.minAperture}
            onChange={(e) => update("minAperture", parseFloat(e.target.value) || 1.4)}
            className={inputClass}
          />
        </label>
        <label className="block text-xs text-[var(--muted)]">
          Ouverture max
          <input
            type="number"
            min={1}
            step={0.1}
            value={draft.maxAperture}
            onChange={(e) => update("maxAperture", parseFloat(e.target.value) || 16)}
            className={inputClass}
          />
        </label>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Créer l&apos;objectif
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
