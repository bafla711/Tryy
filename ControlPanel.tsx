import { useId, type CSSProperties, type ReactNode } from "react";
import { THEMES, type FrameId, type Settings, type ThemeId } from "../lib/invitation";
import { Icon, type IconName } from "./Icons";

/* ————— Small building blocks ————— */

function Section({
  icon,
  title,
  delay,
  children,
}: {
  icon: IconName;
  title: string;
  delay: number;
  children: ReactNode;
}) {
  return (
    <section className="rise-in" style={{ animationDelay: `${delay}ms` }}>
      <h3 className="mb-3.5 flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-lg border border-hero-gold/25 bg-hero-gold/10 text-hero-gold">
          <Icon name={icon} size={15} />
        </span>
        <span className="font-display text-[17px] leading-none text-hero-gold-soft pt-1">{title}</span>
        <span className="h-px flex-1 bg-gradient-to-l from-hero-gold/30 to-transparent" />
      </h3>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const p = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-medium text-cream/90">
          {label}
        </label>
        <span
          dir="ltr"
          className="rounded-md border border-hero-gold/20 bg-hero-gold/10 px-2 py-0.5 text-[11.5px] font-bold tabular-nums text-hero-gold"
        >
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        dir="ltr"
        className="hero-range focus-gold"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ "--p": `${p}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function Toggle({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <div className="text-[13px] font-medium text-cream/90">{label}</div>
        {desc && <div className="mt-0.5 text-[11px] leading-4 text-mist">{desc}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`focus-gold relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-200 ${
          checked
            ? "border-hero-gold/60 bg-gradient-to-l from-hero-gold to-[#ff9d2e] shadow-[0_0_12px_rgba(245,182,46,0.4)]"
            : "border-night-600 bg-night-800"
        }`}
      >
        <span
          className={`absolute top-[2px] right-[2px] h-[18px] w-[18px] rounded-full transition-transform duration-200 ${
            checked ? "-translate-x-[20px] bg-night-950" : "translate-x-0 bg-mist"
          }`}
        />
      </button>
    </div>
  );
}

/* ————— The panel ————— */

export interface ControlPanelProps {
  settings: Settings;
  zoom: number;
  ready: boolean;
  exporting: boolean;
  onPatch: (p: Partial<Settings>) => void;
  onZoom: (z: number) => void;
  onReset: () => void;
  onRandom: () => void;
  onExport: (t: "png" | "jpeg") => void;
}

const FRAME_OPTIONS: { value: FrameId; label: string }[] = [
  { value: "gold", label: "إطار ذهبي مزدوج" },
  { value: "comic", label: "إطار كوميكس أحمر" },
  { value: "dots", label: "نقاط ذهبية" },
  { value: "none", label: "بدون إطار" },
];

export function ControlPanel({
  settings: s,
  zoom,
  ready,
  exporting,
  onPatch,
  onZoom,
  onReset,
  onRandom,
  onExport,
}: ControlPanelProps) {
  const frameId = useId();
  return (
    <div className="space-y-7 p-5">
      <div className="flex items-center justify-between drop-in">
        <h2 className="flex items-center gap-2 font-display text-xl text-cream pt-1">
          <Icon name="sliders" size={19} className="text-hero-gold" />
          لوحة التخصيص
        </h2>
        <span className="flex items-center gap-1.5 rounded-full border border-ok/30 bg-ok/10 px-2.5 py-1 text-[10.5px] font-bold text-ok">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
          </span>
          تحديث مباشر
        </span>
      </div>

      <Section icon="star" title="الأبطال والسمة" delay={40}>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(THEMES) as ThemeId[]).map((id) => {
            const t = THEMES[id];
            const active = s.theme === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => onPatch({ theme: id })}
                className={`focus-gold flex items-center gap-2 rounded-xl border px-3 py-2.5 transition-all duration-200 ${
                  active
                    ? "border-hero-gold/70 bg-hero-gold/10 shadow-[0_0_16px_rgba(245,182,46,0.18)]"
                    : "border-night-600 bg-night-800/70 hover:border-hero-gold/40 hover:bg-night-700/60"
                }`}
              >
                <span className="flex -space-x-1">
                  {t.dots.map((c, i) => (
                    <span
                      key={i}
                      className="h-3.5 w-3.5 rounded-full ring-2 ring-night-950/70"
                      style={{ background: c, zIndex: 3 - i }}
                    />
                  ))}
                </span>
                <span className={`text-[12px] font-bold ${active ? "text-hero-gold-soft" : "text-cream/85"}`}>
                  {t.label}
                </span>
                {active && <Icon name="check" size={13} className="mr-auto text-hero-gold" strokeWidth={2.6} />}
              </button>
            );
          })}
        </div>
        <Toggle
          label="إظهار الشخصيات"
          desc="الأبطال الثلاثة في الأركان"
          checked={s.showChars}
          onChange={(v) => onPatch({ showChars: v })}
        />
        <Slider label="حجم الشخصيات" value={s.charSize} min={60} max={140} unit="٪" onChange={(v) => onPatch({ charSize: v })} />
      </Section>

      <Section icon="palette" title="الألوان والإضاءة" delay={90}>
        <Slider label="تشبّع الألوان" value={s.saturation} min={40} max={170} unit="٪" onChange={(v) => onPatch({ saturation: v })} />
        <Slider label="سطوع الخلفية" value={s.brightness} min={70} max={130} unit="٪" onChange={(v) => onPatch({ brightness: v })} />
        <Slider label="نقاء المنتصف للنص" value={s.purity} min={0} max={80} unit="٪" onChange={(v) => onPatch({ purity: v })} />
        <Slider label="توهّج الأركان" value={s.glow} min={0} max={100} unit="٪" onChange={(v) => onPatch({ glow: v })} />
      </Section>

      <Section icon="sparkles" title="الزخارف والإطار" delay={140}>
        <Slider label="كثافة القصاصات" value={s.confetti} min={0} max={280} onChange={(v) => onPatch({ confetti: v })} />
        <Slider label="حجم القصاصات" value={s.confettiSize} min={8} max={24} unit="px" onChange={(v) => onPatch({ confettiSize: v })} />
        <Slider label="النجوم المتلألئة" value={s.sparkles} min={0} max={70} onChange={(v) => onPatch({ sparkles: v })} />
        <div>
          <label htmlFor={frameId} className="mb-1.5 block text-[13px] font-medium text-cream/90">
            نمط الإطار
          </label>
          <div className="relative">
            <select
              id={frameId}
              value={s.frame}
              onChange={(e) => onPatch({ frame: e.target.value as FrameId })}
              className="focus-gold w-full appearance-none rounded-xl border border-night-600 bg-night-800 px-3 py-2.5 pl-9 text-[13px] font-bold text-cream transition-colors hover:border-hero-gold/40"
            >
              {FRAME_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <Icon
              name="frame"
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-hero-gold"
            />
          </div>
        </div>
      </Section>

      <Section icon="eye" title="المعاينة" delay={190}>
        <Toggle
          label="حركة المعاينة"
          desc="تلألؤ النجوم وطفو الأبطال"
          checked={s.motion}
          onChange={(v) => onPatch({ motion: v })}
        />
        <Toggle
          label="دليل منطقة النص"
          desc="حدود إرشادية لا تظهر في التنزيل"
          checked={s.guides}
          onChange={(v) => onPatch({ guides: v })}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-cream/90">تكبير المعاينة</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="تصغير"
              disabled={zoom <= 50}
              onClick={() => onZoom(Math.max(50, zoom - 10))}
              className="focus-gold grid h-8 w-8 place-items-center rounded-lg border border-night-600 bg-night-800 text-cream/80 transition-colors hover:border-hero-gold/50 hover:text-hero-gold disabled:opacity-35"
            >
              <Icon name="minus" size={14} />
            </button>
            <span dir="ltr" className="w-12 text-center text-[12px] font-bold tabular-nums text-hero-gold">
              {zoom}%
            </span>
            <button
              type="button"
              aria-label="تكبير"
              disabled={zoom >= 170}
              onClick={() => onZoom(Math.min(170, zoom + 10))}
              className="focus-gold grid h-8 w-8 place-items-center rounded-lg border border-night-600 bg-night-800 text-cream/80 transition-colors hover:border-hero-gold/50 hover:text-hero-gold disabled:opacity-35"
            >
              <Icon name="plus" size={14} />
            </button>
            <button
              type="button"
              onClick={() => onZoom(100)}
              className="focus-gold flex h-8 items-center gap-1 rounded-lg border border-night-600 bg-night-800 px-2 text-[11px] font-bold text-mist transition-colors hover:border-hero-gold/50 hover:text-hero-gold"
            >
              <Icon name="fit" size={13} />
              ملاءمة
            </button>
          </div>
        </div>
      </Section>

      <Section icon="download" title="التصدير والتحكم" delay={240}>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!ready || exporting}
            onClick={() => onExport("png")}
            className="focus-gold col-span-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-hero-gold via-[#ffb84a] to-[#ff9d2e] font-display text-lg text-night-950 shadow-lg shadow-hero-gold/25 transition-all duration-200 hover:brightness-110 hover:shadow-hero-gold/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {exporting ? (
              <span className="h-5 w-5 rounded-full border-[2.5px] border-night-950/30 border-t-night-950" style={{ animation: "spin-slow 0.8s linear infinite" }} />
            ) : (
              <Icon name="download" size={19} strokeWidth={2.3} />
            )}
            <span className="pt-1">تنزيل PNG — 1438×2700</span>
          </button>
          <button
            type="button"
            disabled={!ready || exporting}
            onClick={() => onExport("jpeg")}
            className="focus-gold col-span-2 flex h-10 items-center justify-center gap-2 rounded-xl border border-hero-blue-soft/40 bg-hero-blue/10 text-[13px] font-bold text-hero-blue-soft transition-colors hover:bg-hero-blue/25 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Icon name="image" size={16} />
            تنزيل JPG بجودة عالية
          </button>
          <button
            type="button"
            onClick={onRandom}
            className="focus-gold flex h-10 items-center justify-center gap-1.5 rounded-xl border border-hero-gold/30 bg-night-800 text-[12px] font-bold text-hero-gold-soft transition-colors hover:border-hero-gold/60 hover:bg-night-700"
          >
            <Icon name="dice" size={16} />
            توزيع عشوائي
          </button>
          <button
            type="button"
            onClick={onReset}
            className="focus-gold flex h-10 items-center justify-center gap-1.5 rounded-xl border border-night-600 bg-night-800 text-[12px] font-bold text-mist transition-colors hover:border-mist/50 hover:text-cream"
          >
            <Icon name="reset" size={15} />
            إعادة الضبط
          </button>
        </div>
        <p className="flex items-start gap-1.5 text-[11px] leading-5 text-mist">
          <Icon name="info" size={13} className="mt-0.5 shrink-0 text-hero-blue-soft" />
          ملف التنزيل مطابق للمعاينة تماماً وبالمقاس الكامل، والوسط يبقى فارغاً لإضافة اسم الطفل وتفاصيل الدعوة.
        </p>
      </Section>
    </div>
  );
}