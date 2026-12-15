import type { TrustLevel } from "@/lib/types";
import { TRUST_LABELS } from "@/lib/trust";

const styles: Record<TrustLevel, string> = {
  anonymous: "border-white/20 text-mist",
  email: "border-emerald-500/40 text-emerald-300",
  founder: "border-lamp/50 text-lamp-soft",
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
      title="可信度标注：人工审核 + 可选验证，非司法鉴定"
    >
      {label || TRUST_LABELS[lv]}
    </span>
  );
}
