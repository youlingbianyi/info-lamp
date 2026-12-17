import type { TrustLevel } from "@/lib/types";
import { TRUST_HINTS, TRUST_LABELS } from "@/lib/trust";

const styles: Record<TrustLevel, string> = {
  anonymous: "border-line text-muted bg-cream-deep/60",
  email: "border-ok/30 text-ok bg-ok/5",
  founder: "border-forest/25 text-forest bg-forest/5",
};

export function TrustBadge({
  level,
  label,
}: {
  level?: TrustLevel;
  label?: string;
}) {
  const lv: TrustLevel = level || "anonymous";
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[11px] ${styles[lv]}`}
      title={TRUST_HINTS[lv]}
    >
      {label || TRUST_LABELS[lv]}
    </span>
  );
}
