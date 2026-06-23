"use client";

import { formatNumber } from "@/lib/optics";

interface ParameterFieldProps {
  label: string;
  unit: string;
  value: number;
  isManual: boolean;
  onToggleManual: (checked: boolean) => void;
  onChange: (value: number) => void;
  decimals?: number;
}

export function ParameterField({
  label,
  unit,
  value,
  isManual,
  onToggleManual,
  onChange,
  decimals = 2,
}: ParameterFieldProps) {
  return (
    <div
      className={`rounded-lg border p-3 transition-colors ${
        isManual
          ? "border-[var(--accent)] bg-[var(--accent)]/10"
          : "border-[var(--card-border)] bg-[var(--background)] opacity-90"
      }`}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--muted)]">
          <input
            type="checkbox"
            checked={isManual}
            onChange={(e) => onToggleManual(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          <span>{label}</span>
        </label>
        <span
          className={`text-[10px] font-medium uppercase tracking-wide ${
            isManual ? "text-[var(--accent)]" : "text-[var(--muted)]"
          }`}
        >
          {isManual ? "Saisie" : "Calculé"}
        </span>
      </div>
      <div className="flex items-baseline gap-1">
        <input
          type="number"
          value={Number.isFinite(value) ? value.toFixed(decimals) : ""}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          disabled={!isManual}
          step={decimals <= 2 ? 0.1 : 0.001}
          className="w-full bg-transparent text-xl font-semibold outline-none disabled:cursor-not-allowed disabled:text-[var(--muted)]"
        />
        <span className="shrink-0 text-sm text-[var(--muted)]">{unit}</span>
      </div>
      {!isManual && (
        <p className="mt-1 text-[10px] text-[var(--muted)]">
          {formatNumber(value, decimals)} {unit}
        </p>
      )}
    </div>
  );
}
