"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  commonOptionalFields,
  commonRequiredFields,
  templates,
  type FieldDef,
  type TemplateId,
} from "@/content/site";
import {
  readAttribution,
  resolveTopicParam,
  type Attribution,
} from "@/lib/attribution";

type SpeechRec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult:
    | ((event: {
        resultIndex: number;
        results: ArrayLike<{ isFinal?: boolean; 0: { transcript: string } }>;
      }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

declare global {
  interface Window {
    webkitSpeechRecognition?: new () => SpeechRec;
    SpeechRecognition?: new () => SpeechRec;
  }
}

const UNLOCK_KEY = "pathlamp_unlocked";

function FieldInput({
  field,
  value,
  onChange,
  onVoiceTarget,
  forceRequired,
}: {
  field: FieldDef;
  value: string;
  onChange: (v: string) => void;
  onVoiceTarget?: () => void;
  forceRequired?: boolean;
}) {
  const required = forceRequired ?? Boolean(field.required);
  const cls =
    "w-full rounded-lg border border-white/10 bg-night-2 px-3 py-2.5 text-[15px] outline-none focus:border-lamp";
  return (
    <label className="block text-sm">
      <span className="mb-1 flex flex-wrap items-center gap-2 text-mist">
        <span>
          {field.label}
          {required ? " *" : "（选填）"}
        </span>
        {field.multiline && onVoiceTarget ? (
          <button
            type="button"
            onClick={onVoiceTarget}
            className="rounded border border-white/15 px-1.5 py-0.5 text-[11px] text-paper-2 hover:border-lamp/50"
          >
            语音填此项
          </button>
        ) : null}
      </span>
      {field.multiline ? (
        <textarea
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className={cls}
          placeholder={field.placeholder}
        />
      ) : (
        <input
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cls}
          placeholder={field.placeholder}
        />
      )}
      {field.hint ? <span className="mt-1 block text-xs text-mist/80">{field.hint}</span> : null}
    </label>
  );
}

function composeBody(
  topicTitle: string,
  answers: Record<string, string>,
  fieldGroups: { title: string; fields: FieldDef[] }[],
  extraBlocks: { title: string; fields: FieldDef[]; prefix: string }[],
): string {
  const lines: string[] = [`【主侧重：${topicTitle}】`, ""];
  for (const group of fieldGroups) {
    const filled = group.fields.filter((f) => answers[f.key]?.trim());
    if (!filled.length) continue;
    lines.push(`## ${group.title}`);
    for (const f of filled) {
      lines.push(`${f.label}：`);
      lines.push(answers[f.key].trim());
      lines.push("");
    }
  }
  for (const block of extraBlocks) {
    const filled = block.fields.filter(
      (f) => answers[`${block.prefix}${f.key}`]?.trim(),
    );
    if (!filled.length) continue;
    lines.push(`## 附带补充 · ${block.title}`);
    for (const f of filled) {
      const key = `${block.prefix}${f.key}`;
      lines.push(`${f.label}：`);
      lines.push(answers[key].trim());
      lines.push("");
    }
  }
  return lines.join("\n").trim();
}

export function ShareForm({
  initialTopic = "career-switch",
  onUnlocked,
}: {
  initialTopic?: TemplateId;
  onUnlocked?: () => void;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [topic, setTopic] = useState<TemplateId>(initialTopic);
  const [extraTopics, setExtraTopics] = useState<TemplateId[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [enabledOptional, setEnabledOptional] = useState<Record<string, boolean>>({});
  const [showCommonOptional, setShowCommonOptional] = useState(false);
  const [anonymous, setAnonymous] = useState(true);
  const [honesty, setHonesty] = useState(false);
  const [email, setEmail] = useState("");
  const [attribution, setAttribution] = useState<Attribution>({});
  const [voiceKey, setVoiceKey] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "err">("idle");
  const [message, setMessage] = useState("");
  const recognitionRef = useRef<SpeechRec | null>(null);

  const activeTemplate = useMemo(
    () => templates.find((t) => t.id === topic) ?? templates[0],
    [topic],
  );

  const visibleOptional = activeTemplate.optionalFields.filter(
    (f) => enabledOptional[f.key],
  );

  useEffect(() => {
    const attr = readAttribution();
    setAttribution(attr);
    const fromUrl = resolveTopicParam(attr.topic);
    if (fromUrl) setTopic(fromUrl);
  }, []);

  useEffect(() => {
    const Speech =
      typeof window !== "undefined"
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : undefined;
    if (!Speech) return;
    const rec = new Speech();
    rec.lang = "zh-CN";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (event) => {
      let chunk = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const piece = event.results[i];
        if (piece.isFinal) chunk += piece[0].transcript;
      }
      if (chunk && voiceKey) {
        setAnswers((prev) => ({
          ...prev,
          [voiceKey]: `${prev[voiceKey] || ""}${chunk}`,
        }));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
  }, [voiceKey]);

  function setField(key: string, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  function toggleOptional(key: string) {
    setEnabledOptional((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function switchTopic(next: TemplateId) {
    setTopic(next);
    setEnabledOptional({});
    setExtraTopics((prev) => prev.filter((t) => t !== next));
  }

  function toggleExtra(id: TemplateId) {
    if (id === topic) return;
    setExtraTopics((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  }

  function startVoice(key: string) {
    const rec = recognitionRef.current;
    if (!rec) {
      setStatus("err");
      setMessage("当前浏览器不支持语音输入，请用 Chrome / Edge，或直接打字。");
      return;
    }
    if (listening && voiceKey === key) {
      rec.stop();
      setListening(false);
      setVoiceKey(null);
      return;
    }
    if (listening) rec.stop();
    setVoiceKey(key);
    setListening(true);
    setTimeout(() => {
      try {
        recognitionRef.current?.start();
      } catch {
        /* already started */
      }
    }, 50);
  }

  function buildPayloadBody() {
    const extraBlocks = extraTopics.map((id) => {
      const t = templates.find((x) => x.id === id)!;
      return {
        title: t.title,
        fields: t.requiredFields,
        prefix: `extra_${id}__`,
      };
    });
    return composeBody(
      activeTemplate.title,
      answers,
      [
        { title: "最小三项", fields: commonRequiredFields },
        { title: `${activeTemplate.title}·固定项`, fields: activeTemplate.requiredFields },
        { title: `${activeTemplate.title}·选填项`, fields: visibleOptional },
        {
          title: "共同选填",
          fields: showCommonOptional ? commonOptionalFields : [],
        },
      ],
      extraBlocks,
    );
  }

  async function submit() {
    if (!honesty) {
      setStatus("err");
      setMessage("请勾选诚信声明：确认这是亲身经历。");
      return;
    }
    for (const f of commonRequiredFields) {
      if (!answers[f.key]?.trim()) {
        setStatus("err");
        setMessage(`请填写：${f.label}`);
        setStep(1);
        return;
      }
    }

    const body = buildPayloadBody();
    if (body.length < 40) {
      setStatus("err");
      setMessage("内容偏少，请把最小三项写具体一些。");
      return;
    }

    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: answers.name || "",
          industry: answers.industry || answers.industryName || "",
          city: answers.city,
          years: answers.years,
          title: answers.title,
          body,
          topic,
          extraTopics,
          answers,
          anonymous,
          email,
          honestyConfirmed: true,
          attribution,
          source: attribution.from || "web",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("err");
        setMessage(
          [data.error || "提交失败", data.detail ? `（${data.detail}）` : ""]
            .filter(Boolean)
            .join(""),
        );
        return;
      }
      localStorage.setItem(UNLOCK_KEY, "1");
      window.dispatchEvent(new Event("pathlamp-unlocked"));
      onUnlocked?.();
      const q = new URLSearchParams({
        id: data.entry.id,
        topic: data.entry.topic || topic,
      });
      if (data.verifyUrl) q.set("verify", data.verifyUrl);
      router.push(`/success?${q.toString()}`);
    } catch {
      setStatus("err");
      setMessage("网络异常，请稍后重试");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-mist">
        <span className={step === 1 ? "text-lamp-soft" : ""}>① 最小三项</span>
        <span>→</span>
        <span className={step === 2 ? "text-lamp-soft" : ""}>② 补充细节（可跳过）</span>
      </div>

      {attribution.from || attribution.video ? (
        <p className="rounded-lg border border-lamp/20 bg-lamp/5 px-3 py-2 text-xs text-mist">
          来源已记录：
          {[attribution.from, attribution.video, attribution.topic]
            .filter(Boolean)
            .join(" · ")}
        </p>
      ) : null}

      {step === 1 ? (
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            setStep(2);
          }}
        >
          <div>
            <p className="mb-2 text-sm text-mist">主侧重（必选一个）</p>
            <div className="flex flex-wrap gap-2">
              {templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchTopic(t.id)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    topic === t.id
                      ? "border-lamp bg-lamp/15 text-lamp-soft"
                      : "border-white/10 text-paper-2 hover:border-lamp/40"
                  }`}
                >
                  {t.shortTitle}
                </button>
              ))}
            </div>
          </div>

          <section className="space-y-3 rounded-xl border border-lamp/25 bg-lamp/5 p-4">
            <h3 className="text-sm font-medium text-lamp-soft">
              先写这三句就能提交（真比全重要）
            </h3>
            {commonRequiredFields.map((f) => (
              <FieldInput
                key={f.key}
                field={f}
                value={answers[f.key] || ""}
                onChange={(v) => setField(f.key, v)}
                onVoiceTarget={f.multiline ? () => startVoice(f.key) : undefined}
              />
            ))}
          </section>

          <label className="flex items-start gap-2 text-sm text-paper-2">
            <input
              type="checkbox"
              checked={honesty}
              onChange={(e) => setHonesty(e.target.checked)}
              className="mt-1 accent-lamp"
            />
            <span>
              我确认这是<strong className="text-lamp-soft">亲身经历</strong>
              ，虚假可被下架；不泄露隐私、不做广告攻击。*
            </span>
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              className="rounded-lg border border-white/15 px-5 py-3 text-sm hover:border-lamp/50"
            >
              下一步：补充细节
            </button>
            <button
              type="button"
              disabled={status === "loading"}
              onClick={() => submit()}
              className="rounded-lg bg-lamp px-5 py-3 font-medium text-night hover:bg-lamp-soft disabled:opacity-60"
            >
              {status === "loading" ? "提交中…" : "直接提交（最小三项）"}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          <section className="space-y-3 rounded-xl border border-white/10 p-4">
            <h3 className="text-sm font-medium text-paper">
              「{activeTemplate.title}」固定项（建议填）
            </h3>
            {activeTemplate.requiredFields.map((f) => (
              <FieldInput
                key={f.key}
                field={{ ...f, required: false }}
                forceRequired={false}
                value={answers[f.key] || ""}
                onChange={(v) => setField(f.key, v)}
                onVoiceTarget={f.multiline ? () => startVoice(f.key) : undefined}
              />
            ))}
          </section>

          <section className="space-y-3 rounded-xl border border-dashed border-white/15 p-4">
            <h3 className="text-sm font-medium text-paper">选填项（勾选出现）</h3>
            <div className="flex flex-wrap gap-2">
              {activeTemplate.optionalFields.map((f) => {
                const on = Boolean(enabledOptional[f.key]);
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => toggleOptional(f.key)}
                    className={`rounded-full border px-3 py-1 text-xs ${
                      on
                        ? "border-lamp/60 bg-lamp/10 text-lamp-soft"
                        : "border-white/10 text-mist"
                    }`}
                  >
                    {on ? "✓ " : "+ "}
                    {f.label}
                  </button>
                );
              })}
            </div>
            {visibleOptional.map((f) => (
              <FieldInput
                key={f.key}
                field={f}
                value={answers[f.key] || ""}
                onChange={(v) => setField(f.key, v)}
                onVoiceTarget={f.multiline ? () => startVoice(f.key) : undefined}
              />
            ))}
          </section>

          <section className="space-y-3 rounded-xl border border-white/10 p-4">
            <h3 className="text-sm font-medium text-paper">
              还想附带补充其他侧重？（可多选）
            </h3>
            <p className="text-xs text-mist">
              例如主讲转行，也可再勾「公司」补一点入职落差。
            </p>
            <div className="flex flex-wrap gap-2">
              {templates
                .filter((t) => t.id !== topic)
                .map((t) => {
                  const on = extraTopics.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleExtra(t.id)}
                      className={`rounded-full border px-3 py-1.5 text-sm ${
                        on
                          ? "border-lamp bg-lamp/15 text-lamp-soft"
                          : "border-white/10 text-paper-2"
                      }`}
                    >
                      {on ? "✓ " : "+ "}
                      {t.shortTitle}
                    </button>
                  );
                })}
            </div>
            {extraTopics.map((id) => {
              const t = templates.find((x) => x.id === id)!;
              return (
                <div key={id} className="space-y-3 border-t border-white/10 pt-3">
                  <p className="text-xs text-lamp">附带 · {t.title}</p>
                  {t.requiredFields.map((f) => {
                    const key = `extra_${id}__${f.key}`;
                    return (
                      <FieldInput
                        key={key}
                        field={{ ...f, required: false }}
                        forceRequired={false}
                        value={answers[key] || ""}
                        onChange={(v) => setField(key, v)}
                        onVoiceTarget={
                          f.multiline ? () => startVoice(key) : undefined
                        }
                      />
                    );
                  })}
                </div>
              );
            })}
          </section>

          <section className="space-y-3">
            <button
              type="button"
              onClick={() => setShowCommonOptional((v) => !v)}
              className="text-sm text-lamp-soft underline-offset-4 hover:underline"
            >
              {showCommonOptional
                ? "收起共同选填"
                : "展开共同选填（称呼/城市/自由叙述）"}
            </button>
            {showCommonOptional
              ? commonOptionalFields.map((f) => (
                  <FieldInput
                    key={f.key}
                    field={f}
                    value={answers[f.key] || ""}
                    onChange={(v) => setField(f.key, v)}
                    onVoiceTarget={
                      f.multiline ? () => startVoice(f.key) : undefined
                    }
                  />
                ))
              : null}
          </section>

          <section className="space-y-3 rounded-xl border border-white/10 p-4">
            <label className="block text-sm">
              <span className="mb-1 block text-mist">
                邮箱（选填，验证后升「已验证联系方式」）
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-night-2 px-3 py-2.5 outline-none focus:border-lamp"
                placeholder="不会公开展示"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-paper-2">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="accent-lamp"
              />
              匿名展示
            </label>
          </section>

          {listening ? (
            <p className="text-sm text-lamp">正在听写… 再点语音按钮可停止</p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-lg border border-white/15 px-5 py-3 text-sm"
            >
              返回上一步
            </button>
            <button
              type="button"
              disabled={status === "loading"}
              onClick={() => submit()}
              className="rounded-lg bg-lamp px-5 py-3 font-medium text-night hover:bg-lamp-soft disabled:opacity-60"
            >
              {status === "loading" ? "提交中…" : "提交并点亮"}
            </button>
          </div>
        </div>
      )}

      {message ? (
        <p className={`text-sm ${status === "err" ? "text-red-300" : "text-mist"}`}>
          {message}
        </p>
      ) : null}
    </div>
  );
}

export { UNLOCK_KEY };
