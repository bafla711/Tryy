import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ControlPanel } from "./components/ControlPanel";
import { PreviewStage } from "./components/PreviewStage";
import { Icon, type IconName } from "./components/Icons";
import {
  DEFAULTS,
  downloadBlob,
  exportImage,
  loadAssets,
  makeParticles,
  makeSparkles,
  retryAssets,
  type Assets,
  type Settings,
} from "./lib/invitation";

type ToastKind = "ok" | "info" | "danger";
interface Toast {
  id: number;
  kind: ToastKind;
  msg: string;
}

const TOAST_STYLE: Record<ToastKind, { border: string; text: string; icon: IconName }> = {
  ok: { border: "border-s-ok", text: "text-ok", icon: "check" },
  info: { border: "border-s-info", text: "text-info", icon: "info" },
  danger: { border: "border-s-danger", text: "text-danger", icon: "alert" },
};

export default function App() {
  const [settings, setSettings] = useState<Settings>({ ...DEFAULTS });
  const [zoom, setZoom] = useState(100);
  const [assets, setAssets] = useState<Assets | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 4 });
  const [exporting, setExporting] = useState<"png" | "jpeg" | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [loadTick, setLoadTick] = useState(0);

  const timeRef = useRef(0);
  const toastTimer = useRef<number | null>(null);

  const parts = useMemo(() => makeParticles(settings.seed, settings.confetti), [settings.seed, settings.confetti]);
  const sparks = useMemo(() => makeSparkles(settings.seed), [settings.seed]);

  /* Load & prepare artwork (background removal happens once) */
  useEffect(() => {
    let cancelled = false;
    setError(false);
    loadAssets((done, total) => {
      if (!cancelled) setProgress({ done, total });
    })
      .then((a) => {
        if (cancelled) return;
        setAssets(a);
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [loadTick]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = useCallback((kind: ToastKind, msg: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), kind, msg });
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const patch = useCallback((p: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...p }));
  }, []);

  const handleExport = useCallback(
    async (type: "png" | "jpeg") => {
      if (!ready || exporting) return;
      setExporting(type);
      try {
        const blob = await exportImage(settings, assets, parts, sparks, timeRef.current, type);
        const ext = type === "jpeg" ? "jpg" : "png";
        downloadBlob(blob, `birthday-invite-1438x2700.${ext}`);
        showToast("ok", `تم تنزيل الخلفية بمقاس 1438×2700 بصيغة ${ext.toUpperCase()}`);
      } catch {
        showToast("danger", "تعذّر إنشاء الملف، حاول مرة أخرى");
      } finally {
        setExporting(null);
      }
    },
    [ready, exporting, settings, assets, parts, sparks, showToast]
  );

  const handleRandom = useCallback(() => {
    patch({ seed: Math.floor(Math.random() * 0x7fffffff) });
    showToast("info", "تم توليد توزيع عشوائي جديد للقصاصات والنجوم");
  }, [patch, showToast]);

  const handleReset = useCallback(() => {
    setSettings({ ...DEFAULTS });
    setZoom(100);
    showToast("info", "تمت إعادة جميع الإعدادات الافتراضية");
  }, [showToast]);

  const handleRetry = useCallback(() => {
    retryAssets();
    setProgress({ done: 0, total: 4 });
    setLoadTick((n) => n + 1);
  }, []);

  const toastStyle = toast ? TOAST_STYLE[toast.kind] : null;

  return (
    <div className="relative min-h-screen">
      {/* ambient background */}
      <div className="grain fixed inset-0 -z-10 overflow-hidden bg-night-950">
        <div className="halftone absolute inset-0 opacity-60" />
        <div className="aurora-a absolute -top-40 right-[-140px] h-[480px] w-[480px] rounded-full bg-hero-red/12 blur-[150px]" />
        <div className="aurora-b absolute bottom-[-160px] left-[-140px] h-[520px] w-[520px] rounded-full bg-hero-blue/16 blur-[150px]" />
        <div className="absolute top-1/3 left-1/4 h-72 w-72 rounded-full bg-hero-gold/8 blur-[130px]" />
      </div>

      {/* header */}
      <header className="drop-in fixed inset-x-0 top-0 z-40 border-b border-hero-gold/15 bg-night-950/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1720px] items-center gap-3 px-4 lg:px-6">
          <svg width="34" height="34" viewBox="0 0 32 32" className="brand-star shrink-0">
            <path
              d="M16 2l4.2 8.5 9.4 1.4-6.8 6.6 1.6 9.3L16 23.4 7.6 27.8l1.6-9.3L2.4 11.9l9.4-1.4z"
              fill="#f5b62e"
              stroke="#e62429"
              strokeWidth="1.8"
            />
          </svg>
          <div className="min-w-0">
            <h1 className="truncate font-display text-[21px] leading-6 text-cream pt-1">
              دعوة الأبطال الخارقين
            </h1>
            <p className="hidden text-[10.5px] font-medium leading-3 text-mist sm:block">
              خلفية عيد ميلاد ثلاثية الأبعاد — وسط فارغ لنص دعوتك
            </p>
          </div>
          <span
            dir="ltr"
            className="ms-2 hidden shrink-0 items-center gap-1.5 rounded-lg border border-hero-gold/25 bg-hero-gold/10 px-2.5 py-1 text-[11px] font-bold tabular-nums text-hero-gold md:flex"
          >
            <Icon name="ruler" size={13} />
            1438 × 2700 px
          </span>
          <div className="ms-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={!ready || exporting !== null}
              onClick={() => handleExport("jpeg")}
              className="focus-gold hidden h-9 items-center gap-1.5 rounded-xl border border-hero-blue-soft/40 bg-hero-blue/10 px-3 text-[12px] font-bold text-hero-blue-soft transition-colors hover:bg-hero-blue/25 disabled:opacity-45 lg:flex"
            >
              <Icon name="image" size={15} />
              JPG
            </button>
            <button
              type="button"
              disabled={!ready || exporting !== null}
              onClick={() => handleExport("png")}
              className="focus-gold flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-l from-hero-gold to-[#ff9d2e] px-3.5 text-[13px] font-extrabold text-night-950 shadow-md shadow-hero-gold/25 transition-all hover:brightness-110 active:scale-95 disabled:opacity-45 sm:px-4"
            >
              {exporting ? (
                <span
                  className="h-4 w-4 rounded-full border-2 border-night-950/30 border-t-night-950"
                  style={{ animation: "spin-slow 0.8s linear infinite" }}
                />
              ) : (
                <Icon name="download" size={16} strokeWidth={2.4} />
              )}
              تنزيل PNG
            </button>
          </div>
        </div>
      </header>

      {/* main */}
      <main className="mx-auto flex max-w-[1720px] flex-col items-stretch gap-5 px-4 pb-8 pt-[5.5rem] lg:flex-row lg:items-start lg:px-6">
        <PreviewStage
          settings={settings}
          assets={assets}
          ready={ready}
          error={error}
          progress={progress}
          parts={parts}
          sparks={sparks}
          zoom={zoom}
          timeRef={timeRef}
          onRetry={handleRetry}
        />
        <aside className="rise-in w-full shrink-0 overflow-hidden rounded-2xl border border-hero-gold/15 bg-night-900/80 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-sm lg:sticky lg:top-[5.25rem] lg:max-h-[calc(100vh-6.5rem)] lg:w-[368px] lg:overflow-y-auto" style={{ animationDelay: "120ms" }}>
          <ControlPanel
            settings={settings}
            zoom={zoom}
            ready={ready}
            exporting={exporting !== null}
            onPatch={patch}
            onZoom={setZoom}
            onReset={handleReset}
            onRandom={handleRandom}
            onExport={handleExport}
          />
        </aside>
      </main>

      {/* footer */}
      <footer className="mx-auto max-w-[1720px] px-6 pb-6 text-center text-[11px] font-medium text-mist/70">
        صُنعت لأبطال الغد ✦ حرّك المؤشرات وشاهد الخلفية تتغيّر فوراً — ثم نزّلها بالمقاس الكامل 1438×2700
      </footer>

      {/* toast */}
      {toast && toastStyle && (
        <div
          key={toast.id}
          role="status"
          className={`toast-in fixed bottom-5 left-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-xl border border-night-600 ${toastStyle.border} border-s-4 bg-night-800/95 px-4 py-3 shadow-[0_16px_50px_rgba(0,0,0,0.6)] backdrop-blur-md`}
        >
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-night-950/60 ${toastStyle.text}`}>
            <Icon name={toastStyle.icon} size={17} strokeWidth={2.3} />
          </span>
          <span className="text-[12.5px] font-bold leading-5 text-cream">{toast.msg}</span>
        </div>
      )}
    </div>
  );
}