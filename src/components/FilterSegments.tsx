import type { CSSProperties } from "react";

export function FilterSegments<T extends string>({ value, options, onChange, label }: {
  value: T;
  options: readonly { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return <div className="workspace-segmented" role="group" aria-label={label} style={{ "--tab-count": options.length, "--active-tab": Math.max(0, options.findIndex((option) => option.value === value)) } as CSSProperties}>
    {options.map((option) => <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>{option.label}{option.count !== undefined && <span>{option.count}</span>}</button>)}
  </div>;
}
