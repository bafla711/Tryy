import { useCallback, useEffect, useRef, type MutableRefObject } from "react";
import { drawScene, H, W, type Assets, type Particle, type Settings, type Sparkle } from "../lib/invitation";
import { Icon } from "./Icons";

export interface PreviewStageProps {
  settings: Settings;
  assets: Assets | null;
  ready: boolean;
  error: boolean;
  progress: { done: number; total: number };
  parts: Particle[];
  sparks: Sparkle[];
  zoom: number;
  timeRef: MutableRefObject<number>;
  onRetry: () => void;
}

export function PreviewStage({
  settings,
  assets,
  ready,
  error,
  progress,
  parts,
  sparks,
  zoom,
  timeRef,
  onRetry,
}: PreviewStageProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dirtyRef = useRef(true);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const partsRef = useRef(parts);
  partsRef.current = parts;
  const sparksRef = useRef(sparks);
  sparksRef.current = sparks;
  const assetsRef = useRef(assets);
  assetsRef.current = assets;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  /* Fit canvas into the stage box, honoring zoom, capped pixel ratio */
  const fit = useCallback(() => {
    const box = boxRef.current;
    const cv = canvasRef.current;
    if (!box || !cv) return;
    const pad = 40;
    const bw = Math.max(140, box.clientWidth - pad);
    const bh = Math.max(220, box.clientHeight - pad);
    const f = Math.min(bw / W, bh / H) * (zoomRef.current / 100);
    const cssW = Math.max(130, W * f);
    const cssH = (cssW * H) / W;
    cv.style.width = `${cssW}px`;
    cv.style.height = `${cssH}px`;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
    dirtyRef.current = true;
  }, []);

  useEffect(() => {
    fit();
    const ro = new ResizeObserver(fit);
    if (boxRef.current) ro.observe(boxRef.current);
    return () => ro.disconnect();
  }, [fit]);

  useEffect(() => {
    fit();
  }, [zoom, fit]);

  useEffect(() => {
    dirtyRef.current = true;
  }, [settings, parts, sparks, assets, ready]);

  /* Single animation loop — advances time only when motion is on,
     redraws on demand otherwise. */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - last);
      last = now;
      const s = settingsRef.current;
      if (s.motion) timeRef.current += dt / 1000;
      if (!s.motion && !dirtyRef.current) return;
      dirtyRef.current = false;
      const cv = canvasRef.current;
      if (!cv) return;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      drawScene(
        ctx,
        cv.width,
        cv.height,
        s,
        assetsRef.current,
        partsRef.current,
        sparksRef.current,
        timeRef.current,
        s.guides
      );
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [timeRef]);

  const pct = Math.round((progress.done / progress.total) * 100);

  return (
    <div className="stage-in flex min-w-0 flex-1 flex-col gap-3">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2 px-1">
        <h2 className="flex items-center gap-2 font-display text-lg text-cream pt-0.5">
          <Icon name="eye" size={17} className="text-hero-gold" />
          المعاينة الحية
        </h2>
        <span
          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
            settings.motion
              ? "border-ok/30 bg-ok/10 text-ok"
              : "border-warn/30 bg-warn/10 text-warn"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${settings.motion ? "animate-pulse bg-ok" : "bg-warn"}`} />
          {settings.motion ? "متحركة" : "متوقفة"}
        </span>
        <div className="ms-auto flex items-center gap-2">
          <span dir="ltr" className="rounded-md border border-night-600 bg-night-800/80 px-2 py-0.5 text-[11px] font-bold tabular-nums text-mist">
            {zoom}%
          </span>
          <span dir="ltr" className="flex items-center gap-1.5 rounded-md border border-hero-gold/25 bg-hero-gold/10 px-2 py-0.5 text-[11px] font-bold tabular-nums text-hero-gold">
            <Icon name="ruler" size={12} />
            1438 × 2700
          </span>
        </div>
      </div>

      {/* stage */}
      <div
        ref={boxRef}
        className="halftone relative flex h-[62vh] min-h-[380px] overflow-auto rounded-2xl border border-hero-gold/15 bg-night-900/70 shadow-[inset_0_0_60px_rgba(6,11,28,0.8)] lg:h-[calc(100vh-13.2rem)]"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="aurora-a absolute -top-24 -left-24 h-80 w-80 rounded-full bg-hero-red/15 blur-[110px]" />
          <div className="aurora-b absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-hero-blue/20 blur-[110px]" />
        </div>
        <div className="relative m-auto p-5">
          <canvas
            ref={canvasRef}
            className="block rounded-lg shadow-[0_25px_80px_rgba(0,0,0,0.65)] ring-1 ring-hero-gold/30"
          />
          {!ready && !error && (
            <div className="absolute inset-5 z-10 grid place-items-center rounded-lg bg-night-950/80 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-4">
                <svg width="52" height="52" viewBox="0 0 32 32" style={{ animation: "spin-slow 2.6s linear infinite" }}>
                  <path
                    d="M16 2l4.2 8.5 9.4 1.4-6.8 6.6 1.6 9.3L16 23.4 7.6 27.8l1.6-9.3L2.4 11.9l9.4-1.4z"
                    fill="#f5b62e"
                    stroke="#e62429"
                    strokeWidth="1.6"
                  />
                </svg>
                <div className="font-display text-xl text-hero-gold-soft">جارٍ تجهيز الأبطال…</div>
                <div className="h-2 w-44 overflow-hidden rounded-full bg-night-700">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-hero-gold to-hero-red transition-all duration-500"
                    style={{ width: `${Math.max(8, pct)}%` }}
                  />
                </div>
                <div dir="ltr" className="text-[11px] font-bold tabular-nums text-mist">
                  {progress.done} / {progress.total}
                </div>
              </div>
            </div>
          )}
          {error && (
            <div className="absolute inset-5 z-10 grid place-items-center rounded-lg bg-night-950/85 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-3 px-6 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-danger/40 bg-danger/10 text-danger">
                  <Icon name="alert" size={24} />
                </span>
                <div className="font-display text-lg text-cream">تعذّر تحميل صور الخلفية</div>
                <p className="text-[12px] text-mist">حدث خطأ أثناء تجهيز العناصر، أعد المحاولة.</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="focus-gold mt-1 flex items-center gap-2 rounded-xl border border-hero-gold/40 bg-hero-gold/10 px-4 py-2 text-[13px] font-bold text-hero-gold transition-colors hover:bg-hero-gold/20"
                >
                  <Icon name="reset" size={15} />
                  إعادة المحاولة
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* info strip */}
      <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] font-bold text-mist">
        <span className="flex items-center gap-1.5 rounded-lg border border-night-600 bg-night-800/70 px-2.5 py-1.5">
          <Icon name="gift" size={13} className="text-hero-red" />
          الوسط فارغ جاهز لنص الدعوة
        </span>
        <span className="flex items-center gap-1.5 rounded-lg border border-night-600 bg-night-800/70 px-2.5 py-1.5">
          <Icon name="sparkles" size={13} className="text-hero-gold" />
          <span dir="ltr" className="tabular-nums">{settings.confetti}</span> قصاصة •{" "}
          <span dir="ltr" className="tabular-nums">{settings.sparkles}</span> نجمة
        </span>
        <span className="flex items-center gap-1.5 rounded-lg border border-night-600 bg-night-800/70 px-2.5 py-1.5">
          <Icon name="image" size={13} className="text-hero-blue-soft" />
          تصدير PNG / JPG بالمقاس الكامل
        </span>
        <span className="ms-auto hidden items-center gap-1.5 text-[10.5px] font-medium text-mist/70 md:flex">
          <Icon name="info" size={12} />
          الأدلة الإرشادية لا تظهر في الملف المصدَّر
        </span>
      </div>
    </div>
  );
}