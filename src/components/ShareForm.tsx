"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  commonOptionalFields,
  commonRequiredFields,
  structureFields,
  templates,
  type FieldDef,
  type TemplateId,
} from "@/content/site";
import {
  readAttribution,
  resolveTopicParam,
  type Attribution,
} from "@/lib/attribution";
import type { StoryConsent } from "@/lib/types";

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
    "w-full rounded-lg border border-line bg-cream px-3 py-2.5 text-[15px] text-ink outline-none focus:border-forest";
  return (
    <label className="block text-sm">
      <span className="mb-1 flex flex-wrap items-center gap-2 text-muted">
        <span>
          {field.label}
          {required ? " *" : "（选填）"}
        </span>
        {field.multiline && onVoiceTarget ? (
          <button
            type="button"
            onClick={onVoiceTarget}
            className="rounded border border-line px-1.5 py-0.5 text-[11px] text-ink/70 hover:border-forest/50"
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
      {field.hint ? (
        <span className="mt-1 block text-xs text-muted">{field.hint}</span>
      ) : null}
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
    for (const f of filled) {
      lines.push(`## ${f.label}`);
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

const emptyConsent = (): StoryConsent => ({
  publish: false,
  anonymousPublish: true,
  contentReuse: false,
  contactOk: false,
  analyticsOk: false,
});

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
  const [enabledOptional, setEnabledOptional] = useState<Record<string, boolean>>(
    {},
  );
  const [showCommonOptional, setShowCommonOptional] = useState(false);
  const [anonymous, setAnonymous] = useState(true);
  const [honesty, setHonesty] = useState(false);
  const [consent, setConsent] = useState<StoryConsent>(emptyConsent);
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
        { title: "元信息", fields: commonRequiredFields },
        { title: "经历四块", fields: structureFields },
        {
          title: `${activeTemplate.title}·固定项`,
          fields: activeTemplate.requiredFields,
        },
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
    if (!consent.publish) {
      setStatus("err");
      setMessage("请勾选：同意公开经历（可匿名）。");
      return;
    }
    for (const f of [...commonRequiredFields, ...structureFields]) {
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
      setMessage("内容偏少，请把经历四块写具体一些。");
      return;
    }

    const finalConsent: StoryConsent = {
      ...consent,
      anonymousPublish: anonymous || consent.anonymousPublish,
    };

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
          consent: finalConsent,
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
      <div className="flex items-center gap-2 text-sm text-muted">
        <span className={step === 1 ? "text-forest" : ""}>① 经历四块</span>
        <span>→</span>
        <span className={step === 2 ? "text-forest" : ""}>
          ② 补充细节与授权（可跳过细节）
        </span>
      </div>

      {attribution.from || attribution.video ? (
        <p className="rounded-lg border border-forest/20 bg-forest/5 px-3 py-2 text-xs text-muted">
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
            <p className="mb-2 text-sm text-muted">主侧重（必选一个）</p>
            <div className="flex flex-wrap gap-2">
              {templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchTopic(t.id)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    topic === t.id
                      ? "border-forest bg-forest/10 text-forest"
                      : "border-line text-ink/80 hover:border-forest/40"
                  }`}
                >
                  {t.shortTitle}
                </button>
              ))}
            </div>
          </div>

          <section className="space-y-3 rounded-xl border border-forest/30 bg-forest/5 p-4">
            <h3 className="text-sm font-medium text-forest">
              先写清坐标（标题 / 行业岗位 / 年份）
            </h3>
            {commonRequiredFields.map((f) => (
              <FieldInput
                key={f.key}
                field={f}
                value={answers[f.key] || ""}
                onChange={(v) => setField(f.key, v)}
              />
            ))}
          </section>

          <section className="space-y-3 rounded-xl border border-line p-4">
            <h3 className="text-sm font-medium text-ink">
              统一阅读结构（写事实，判断留给读者）
            </h3>
            <p className="text-xs text-muted">
              尽量具体：时间、岗位、结果。避免人身攻击或未经证实的指控。
            </p>
            {structureFields.map((f) => (
              <FieldInput
                key={f.key}
                field={f}
                value={answers[f.key] || ""}
                onChange={(v) => setField(f.key, v)}
                onVoiceTarget={f.multiline ? () => startVoice(f.key) : undefined}
              />
            ))}
          </section>

          <label className="flex items-start gap-2 text-sm text-ink/80">
            <input
              type="checkbox"
              checked={honesty}
              onChange={(e) => setHonesty(e.target.checked)}
              className="mt-1 accent-forest"
            />
            <span>
              我确认这是<strong className="text-forest">亲身经历</strong>
              ，虚假可被下架；不泄露隐私、不做广告攻击。*
            </span>
          </label>

          <label className="flex items-start gap-2 text-sm text-ink/80">
            <input
              type="checkbox"
              checked={consent.publish}
              onChange={(e) =>
                setConsent((c) => ({ ...c, publish: e.target.checked }))
              }
              className="mt-1 accent-forest"
            />
            <span>
              同意公开经历 *（可匿名；更多用途授权可在下一步勾选）
            </span>
          </label>

          <label className="flex items-center gap-2 text-sm text-ink/80">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => {
                setAnonymous(e.target.checked);
                setConsent((c) => ({
                  ...c,
                  anonymousPublish: e.target.checked,
                }));
              }}
              className="accent-forest"
            />
            匿名展示
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              className="rounded-lg border border-line px-5 py-3 text-sm hover:border-forest/40"
            >
              下一步：补充与授权
            </button>
            <button
              type="button"
              disabled={status === "loading"}
              onClick={() => submit()}
              className="btn-forest rounded-lg px-5 py-3 font-medium disabled:opacity-60"
            >
              {status === "loading" ? "提交中…" : "直接提交"}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          <section className="space-y-3 rounded-xl border border-line p-4">
            <h3 className="text-sm font-medium text-ink">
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

          <section className="space-y-3 rounded-xl border border-dashed border-line p-4">
            <h3 className="text-sm font-medium text-ink">选填项（勾选出现）</h3>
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
                        ? "border-forest/50 bg-forest/10 text-forest"
                        : "border-line text-muted"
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

          <section className="space-y-3 rounded-xl border border-line p-4">
            <h3 className="text-sm font-medium text-ink">
              还想附带补充其他侧重？（可多选）
            </h3>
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
                          ? "border-forest bg-forest/10 text-forest"
                          : "border-line text-ink/80"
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
                <div key={id} className="space-y-3 border-t border-line pt-3">
                  <p className="text-xs text-forest">附带 · {t.title}</p>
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
              className="text-sm text-forest underline-offset-4 hover:underline"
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

          <section className="space-y-3 rounded-xl border border-line p-4">
            <label className="block text-sm">
              <span className="mb-1 block text-muted">
                邮箱（选填：验证后升为「联系渠道已验证」，不等于经历已核实）
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-line bg-cream px-3 py-2.5 outline-none focus:border-forest"
                placeholder="不会公开展示"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-ink/80">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => {
                  setAnonymous(e.target.checked);
                  setConsent((c) => ({
                    ...c,
                    anonymousPublish: e.target.checked,
                  }));
                }}
                className="accent-forest"
              />
              匿名展示
            </label>
          </section>

          <section className="space-y-3 rounded-xl border border-forest/30 bg-forest/5 p-4">
            <h3 className="text-sm font-medium text-forest">公开与用途授权</h3>
            <p className="text-xs text-muted">
              投稿不等于默认授权所有用途。请分项勾选。删除/撤回请见页脚联系方式。
            </p>
            {(
              [
                {
                  key: "publish" as const,
                  label: "同意公开经历 *",
                  required: true,
                },
                {
                  key: "anonymousPublish" as const,
                  label: "同意以匿名方式公开展示",
                },
                {
                  key: "contentReuse" as const,
                  label: "同意整理进视频、文章或研究报告（可脱敏）",
                },
                {
                  key: "contactOk" as const,
                  label: "愿意接受后续联系（需填写邮箱才有意义）",
                },
                {
                  key: "analyticsOk" as const,
                  label: "允许用于去标识化统计分析",
                },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-2 text-sm text-ink/80"
              >
                <input
                  type="checkbox"
                  checked={consent[item.key]}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setConsent((c) => ({ ...c, [item.key]: checked }));
                    if (item.key === "anonymousPublish") setAnonymous(checked);
                  }}
                  className="mt-1 accent-forest"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </section>

          {listening ? (
            <p className="text-sm text-forest">正在听写… 再点语音按钮可停止</p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-lg border border-line px-5 py-3 text-sm"
            >
              返回上一步
            </button>
            <button
              type="button"
              disabled={status === "loading"}
              onClick={() => submit()}
              className="btn-forest rounded-lg px-5 py-3 font-medium disabled:opacity-60"
            >
              {status === "loading" ? "提交中…" : "提交经历"}
            </button>
          </div>
        </div>
      )}

      {message ? (
        <p
          className={`text-sm ${status === "err" ? "text-red-600" : "text-muted"}`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
