/**
 * Design philosophy — Obsidian Precision:
 * A fixed cinematic product film with sparse technical annotation. Keep #000000,
 * crisp white type, hairline graphite rules, and Signal Cobalt #0A84FF purposeful.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Aperture,
  ArrowDown,
  ArrowUpRight,
  BatteryCharging,
  ChevronDown,
  Cpu,
  Globe2,
  Radio,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

const FRAME_SOURCES = [
  "/manus-storage/ezgif-frame-001_d19c3b00.jpg",
  "/manus-storage/ezgif-frame-002_ca66ad13.jpg",
  "/manus-storage/ezgif-frame-003_4afe568f.jpg",
  "/manus-storage/ezgif-frame-004_a1a3db1e.jpg",
  "/manus-storage/ezgif-frame-005_333bc20f.jpg",
  "/manus-storage/ezgif-frame-006_7d031559.jpg",
  "/manus-storage/ezgif-frame-007_a4dc8b55.jpg",
  "/manus-storage/ezgif-frame-008_5276e3d5.jpg",
  "/manus-storage/ezgif-frame-009_1caeb9db.jpg",
  "/manus-storage/ezgif-frame-010_9d6efbec.jpg",
  "/manus-storage/ezgif-frame-011_f05741bd.jpg",
  "/manus-storage/ezgif-frame-012_2701d344.jpg",
  "/manus-storage/ezgif-frame-013_673da1f3.jpg",
  "/manus-storage/ezgif-frame-014_c53ff11a.jpg",
  "/manus-storage/ezgif-frame-015_3b0c93c0.jpg",
  "/manus-storage/ezgif-frame-016_e3dd93cb.jpg",
  "/manus-storage/ezgif-frame-017_db9f95ac.jpg",
  "/manus-storage/ezgif-frame-018_1ede4979.jpg",
  "/manus-storage/ezgif-frame-019_7a792b3e.jpg",
  "/manus-storage/ezgif-frame-020_470f0624.jpg",
  "/manus-storage/ezgif-frame-021_3006c631.jpg",
  "/manus-storage/ezgif-frame-022_919a2675.jpg",
  "/manus-storage/ezgif-frame-023_0e9eb093.jpg",
  "/manus-storage/ezgif-frame-024_453f7554.jpg",
  "/manus-storage/ezgif-frame-025_adaf7550.jpg",
  "/manus-storage/ezgif-frame-026_944b9a9c.jpg",
  "/manus-storage/ezgif-frame-027_755b8e3f.jpg",
  "/manus-storage/ezgif-frame-028_6ad256ed.jpg",
  "/manus-storage/ezgif-frame-029_12b24af3.jpg",
  "/manus-storage/ezgif-frame-030_32e979ea.jpg",
  "/manus-storage/ezgif-frame-031_d2aa6045.jpg",
  "/manus-storage/ezgif-frame-032_185911b2.jpg",
  "/manus-storage/ezgif-frame-033_f2a08316.jpg",
  "/manus-storage/ezgif-frame-034_12ab2319.jpg",
  "/manus-storage/ezgif-frame-035_560bd315.jpg",
  "/manus-storage/ezgif-frame-036_92ad4260.jpg",
  "/manus-storage/ezgif-frame-037_7912aedc.jpg",
  "/manus-storage/ezgif-frame-038_0a73b432.jpg",
  "/manus-storage/ezgif-frame-039_c914689a.jpg",
  "/manus-storage/ezgif-frame-040_9ccad226.jpg",
  "/manus-storage/ezgif-frame-041_e0818b54.jpg",
  "/manus-storage/ezgif-frame-042_a5f58e5b.jpg",
  "/manus-storage/ezgif-frame-043_d735191e.jpg",
  "/manus-storage/ezgif-frame-044_e2078e5e.jpg",
  "/manus-storage/ezgif-frame-045_80c6b657.jpg",
  "/manus-storage/ezgif-frame-046_3832e221.jpg",
  "/manus-storage/ezgif-frame-047_d8d40d2d.jpg",
  "/manus-storage/ezgif-frame-048_5abdd3fb.jpg",
  "/manus-storage/ezgif-frame-049_d24b7fe6.jpg",
  "/manus-storage/ezgif-frame-050_8322dd16.jpg",
  "/manus-storage/ezgif-frame-051_67cc2a52.jpg",
  "/manus-storage/ezgif-frame-052_391e17da.jpg",
  "/manus-storage/ezgif-frame-053_90e18d2d.jpg",
  "/manus-storage/ezgif-frame-054_d230d13d.jpg",
  "/manus-storage/ezgif-frame-055_21126854.jpg",
  "/manus-storage/ezgif-frame-056_c877031e.jpg",
  "/manus-storage/ezgif-frame-057_7cb266e5.jpg",
  "/manus-storage/ezgif-frame-058_5083d3f7.jpg",
  "/manus-storage/ezgif-frame-059_3f97b931.jpg",
  "/manus-storage/ezgif-frame-060_52512b01.jpg",
  "/manus-storage/ezgif-frame-061_7265d216.jpg",
  "/manus-storage/ezgif-frame-062_6ffaa787.jpg",
  "/manus-storage/ezgif-frame-063_ef42ea45.jpg",
  "/manus-storage/ezgif-frame-064_e32dca6e.jpg",
  "/manus-storage/ezgif-frame-065_70f2da21.jpg",
  "/manus-storage/ezgif-frame-066_253ecc34.jpg",
  "/manus-storage/ezgif-frame-067_fc97250c.jpg",
  "/manus-storage/ezgif-frame-068_dd67e02d.jpg",
];

type Chapter = "intro" | "silicon" | "connectivity" | "optics";

const chapters: Array<{ key: Chapter; range: [number, number] }> = [
  { key: "intro", range: [0, 16] },
  { key: "silicon", range: [17, 34] },
  { key: "connectivity", range: [35, 51] },
  { key: "optics", range: [52, 67] },
];

const featureCards = [
  {
    icon: Cpu,
    eyebrow: "A20 Pro",
    title: "2nm, in its element.",
    metric: "+18%",
    metricLabel: "performance throughput",
    detail: "30% less power for each high-intensity task, designed to keep the next idea moving.",
    image: "/manus-storage/iphone18-silicon-architecture_11ea0e8c.jpg",
  },
  {
    icon: Radio,
    eyebrow: "Apple C2",
    title: "A clearer way through.",
    metric: "5G + satellite",
    metricLabel: "native connectivity layer",
    detail: "A unified modem concept pairing dense urban coverage with a satellite route when the grid falls away.",
    image: "/manus-storage/iphone18-satellite-connectivity_6ab8a238.jpg",
  },
  {
    icon: BatteryCharging,
    eyebrow: "Power engine",
    title: "The day, extended.",
    metric: "5,000+ mAh",
    metricLabel: "high-density cell concept",
    detail: "A layered thermal platform routes heat with more control, supporting sustained performance and multi-day efficiency.",
    image: "/manus-storage/iphone18-thermal-core_6122b7a2.jpg",
  },
];

function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number) {
  const sourceRatio = image.naturalWidth / image.naturalHeight;
  const targetRatio = width / height;
  let drawWidth = width;
  let drawHeight = height;
  let x = 0;
  let y = 0;

  if (sourceRatio > targetRatio) {
    drawHeight = height;
    drawWidth = height * sourceRatio;
    x = (width - drawWidth) / 2;
  } else {
    drawWidth = width;
    drawHeight = width / sourceRatio;
    y = (height - drawHeight) / 2;
  }

  ctx.drawImage(image, x, y, drawWidth, drawHeight);
}

function getChapter(frame: number): Chapter {
  return chapters.find(({ range }) => frame >= range[0] && frame <= range[1])?.key ?? "intro";
}

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const targetFrameRef = useRef(0);
  const drawnFrameRef = useRef(-1);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const [loadedCount, setLoadedCount] = useState(0);
  const [frameIndex, setFrameIndex] = useState(0);
  const [activeChapter, setActiveChapter] = useState<Chapter>("intro");
  const [aperture, setAperture] = useState(1.8);
  const prefersReducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;

    const render = () => {
      const image = imagesRef.current[targetFrameRef.current];
      if (!image?.complete || !image.naturalWidth) return;

      const bounds = canvas.getBoundingClientRect();
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.fillStyle = "#000";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.restore();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      context.save();
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      drawCover(context, image, bounds.width, bounds.height);
      context.restore();
      drawnFrameRef.current = targetFrameRef.current;
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(bounds.width * pixelRatio);
      canvas.height = Math.round(bounds.height * pixelRatio);
      render();
    };

    const preload = () => {
      let successfulLoads = 0;
      const updateProgress = () => {
        successfulLoads += 1;
        if (successfulLoads === 1 || successfulLoads === FRAME_SOURCES.length || successfulLoads % 8 === 0) {
          setLoadedCount(successfulLoads);
        }
      };

      imagesRef.current = FRAME_SOURCES.map((source, index) => {
        const image = new Image();
        image.decoding = "async";
        image.onload = () => {
          updateProgress();
          if (index === 0 || index === targetFrameRef.current) render();
        };
        image.onerror = updateProgress;
        image.src = source;
        return image;
      });
    };

    const updateFrame = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const stageTop = stage.offsetTop;
      const stageLength = Math.max(stage.offsetHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max((window.scrollY - stageTop) / stageLength, 0), 1);
      const nextFrame = prefersReducedMotion ? 34 : Math.min(FRAME_SOURCES.length - 1, Math.round(progress * (FRAME_SOURCES.length - 1)));
      targetFrameRef.current = nextFrame;

      if (nextFrame !== drawnFrameRef.current) render();
      setFrameIndex((current) => (current === nextFrame ? current : nextFrame));
      const chapter = getChapter(nextFrame);
      setActiveChapter((current) => (current === chapter ? current : chapter));
    };

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        updateFrame();
      });
    };

    resize();
    preload();
    updateFrame();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [prefersReducedMotion]);

  const scrollToFeatureGrid = () => document.getElementById("architecture")?.scrollIntoView({ behavior: "smooth" });
  const replay = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const focusStrength = Math.round((4.2 - aperture) / 2.8 * 100);
  const apertureDiameter = 27 + (aperture - 1.4) * 12;

  return (
    <main className="bg-black text-white selection:bg-[#0A84FF] selection:text-white">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.09] bg-black/45 backdrop-blur-2xl">
        <div className="mx-auto flex h-15 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a href="#top" className="flex items-center gap-3" aria-label="iPhone 18 Pro, return to top">
            <span className="brand-mark" aria-hidden="true"><img src="/manus-storage/iphone18-signal-mark_59b6d085.png" className="h-10 w-10 object-contain" alt="" /><i /></span>
            <span className="text-[13px] font-semibold tracking-[-0.02em]">iPhone 18 Pro</span>
          </a>
          <div className="flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.18em] text-white/60 sm:gap-7">
            <a href="#architecture" className="hidden transition-colors hover:text-white sm:inline">Architecture</a>
            <a href="#aperture" className="hidden transition-colors hover:text-white sm:inline">Optics</a>
            <button onClick={scrollToFeatureGrid} className="rounded-full border border-white/20 px-3.5 py-2 text-white transition-all duration-150 hover:border-white/50 hover:bg-white/10 active:scale-[0.97]">Explore</button>
          </div>
        </div>
      </header>

      <section id="top" ref={stageRef} className="relative h-[680vh] min-h-[4600px]">
        <div className="sticky top-0 h-screen w-screen overflow-hidden bg-black">
          <img src={FRAME_SOURCES[0]} className="absolute inset-0 h-full w-full object-cover opacity-70" alt="" aria-hidden="true" />
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full scale-[1.045]" aria-hidden="true">
            Your browser does not support the canvas element.
          </canvas>
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.56)_0%,rgba(0,0,0,0.12)_38%,rgba(0,0,0,0.08)_60%,rgba(0,0,0,0.56)_100%)]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34vh] bg-gradient-to-t from-black via-black/20 to-transparent" />

          <div className="absolute left-4 top-1/2 z-10 hidden h-[250px] -translate-y-1/2 items-center gap-3 sm:flex xl:left-5">
            <span className="font-mono text-[9px] tracking-[0.18em] text-white/40">FRAME</span>
            <div className="relative h-full w-px bg-white/20">
              <div className="absolute left-1/2 w-[3px] -translate-x-1/2 bg-[#0A84FF] shadow-[0_0_12px_rgba(10,132,255,0.8)]" style={{ height: `${(frameIndex / (FRAME_SOURCES.length - 1)) * 100}%` }} />
            </div>
            <span className="font-mono text-[10px] text-white/70">{String(frameIndex + 1).padStart(2, "0")}/68</span>
          </div>

          <div className="film-hud" aria-live="polite">
            <span className="signal-status"><i /> SEQUENCE LIVE</span>
            <span className="hidden sm:inline">A20 PRO / FILM 01</span>
            <span>{String(frameIndex + 1).padStart(2, "0")} : {String(FRAME_SOURCES.length).padStart(2, "0")}</span>
          </div>

          <div className="film-caption"><span className="film-caption-line" /><span>{activeChapter === "intro" ? "OPENING / FORM" : activeChapter === "silicon" ? "SILICON / 2NM" : activeChapter === "connectivity" ? "C2 / SIGNAL" : "OPTICS / LIGHT"}</span></div>

          <div className={`stage-copy stage-intro ${activeChapter === "intro" ? "is-active" : ""}`}>
            <p className="eyebrow"><span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#0A84FF]" />NEXT-GEN ARCHITECTURE</p>
            <h1 className="mt-5 max-w-[620px] text-[clamp(3.7rem,8vw,8.6rem)] font-bold leading-[0.86] tracking-[-0.075em]">iPhone<br />18 Pro</h1>
            <p className="mt-7 max-w-[380px] text-[16px] leading-relaxed text-white/72 sm:text-[18px]">A20 Pro on 2nm. The first architecture built for the space between every moment.</p>
            <button onClick={scrollToFeatureGrid} className="pointer-events-auto mt-8 inline-flex items-center gap-3 border-b border-white/50 pb-2 text-[12px] font-medium uppercase tracking-[0.18em] transition-colors hover:border-[#0A84FF] hover:text-[#66adff] active:scale-[0.97]">Start the reveal <ArrowDown size={14} /></button>
          </div>

          <div className={`stage-copy stage-silicon ${activeChapter === "silicon" ? "is-active" : ""}`}>
            <p className="eyebrow">01 / SILICON</p>
            <h2>Power, refined<br /><span>down to 2nm.</span></h2>
            <div className="metric-row">
              <span className="metric-value">+18%</span><span className="metric-copy">faster performance<br />for every core idea</span>
            </div>
            <p className="mt-6 max-w-[320px] text-[14px] leading-relaxed text-white/65">30% less power when the work gets serious. A20 Pro redraws what responsive can feel like.</p>
          </div>

          <div className={`stage-copy stage-connectivity ${activeChapter === "connectivity" ? "is-active" : ""}`}>
            <p className="eyebrow">02 / APPLE C2</p>
            <h2>A signal with<br /><span>more to say.</span></h2>
            <p className="mt-6 max-w-[340px] text-[14px] leading-relaxed text-white/65">Native cellular intelligence, enhanced 5G satellite connectivity, and a control that keeps your precise location precisely yours.</p>
            <div className="mt-8 flex items-center gap-3 border-l border-[#0A84FF] pl-4 text-[12px] font-medium uppercase tracking-[0.12em] text-white/88"><ShieldCheck size={17} className="text-[#0A84FF]" /> Limit Precise Location</div>
          </div>

          <div className={`stage-copy stage-optics ${activeChapter === "optics" ? "is-active" : ""}`}>
            <p className="eyebrow">03 / OPTICS</p>
            <h2>Light, on<br /><span>your terms.</span></h2>
            <p className="mt-6 max-w-[330px] text-[14px] leading-relaxed text-white/65">A variable aperture main camera opens and closes with intent. A slimmer Dynamic Island makes more room for the moment.</p>
            <div className="mt-8 flex gap-8 border-t border-white/20 pt-4">
              <span className="font-mono text-[11px] text-white/58">f/1.4—f/4.0</span>
              <span className="font-mono text-[11px] text-white/58">−35% cutout</span>
            </div>
          </div>

          <div className="absolute bottom-7 left-5 right-5 z-20 flex items-end justify-between sm:bottom-9 sm:left-8 sm:right-8 lg:left-12 lg:right-12">
            <div className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-white/50 md:block">Scroll to advance the frame film</div>
            <div className="ml-auto flex items-center gap-3 text-[10px] font-mono text-white/50"><span className={`h-1.5 w-1.5 rounded-full ${loadedCount === FRAME_SOURCES.length ? "bg-[#0A84FF]" : "bg-white/45"}`} /><span>{loadedCount === FRAME_SOURCES.length ? "FRAME BUFFER READY" : `BUFFERING ${Math.round((loadedCount / FRAME_SOURCES.length) * 100)}%`}</span></div>
          </div>
        </div>
      </section>

      <section id="architecture" className="relative overflow-hidden border-t border-white/10 px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_0%,rgba(10,132,255,0.12),transparent_30%)]" />
        <div className="relative mx-auto max-w-[1440px]">
          <div className="section-meta"><span>SYS / 01</span><i /><span>PERFORMANCE / CONNECTIVITY / POWER</span></div>
          <div className="grid gap-8 border-b border-white/15 pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div><p className="eyebrow">THE PRO ARCHITECTURE</p><h2 className="mt-5 max-w-[690px] text-[clamp(2.8rem,5.1vw,5.8rem)] font-bold leading-[0.92] tracking-[-0.065em]">Every system,<br />in sync.</h2></div>
            <p className="max-w-[380px] text-[16px] leading-relaxed text-white/62 lg:justify-self-end">A complete release platform built around a single idea: better performance should feel quieter, longer, and more personal.</p>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {featureCards.map(({ icon: Icon, eyebrow, title, metric, metricLabel, detail, image }, index) => (
              <article key={eyebrow} className="feature-card group relative min-h-[510px] overflow-hidden border border-white/[0.12] bg-[#050505] p-6 sm:p-7">
                <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.3)_0%,rgba(0,0,0,0.92)_72%)]" />
                <div className="relative flex h-full flex-col">
                  <div className="flex items-start justify-between"><span className="flex items-center gap-3"><span className="h-1.5 w-1.5 rounded-full bg-[#0A84FF]" /><Icon size={21} strokeWidth={1.5} className="text-[#55a8ff]" /></span><span className="font-mono text-[10px] text-white/40">SYS-0{index + 1}</span></div>
                  <div className="mt-auto"><p className="eyebrow">{eyebrow}</p><h3 className="mt-3 text-[29px] font-semibold leading-[1.03] tracking-[-0.05em]">{title}</h3><div className="mt-7 border-t border-white/20 pt-4"><div className="text-[23px] font-semibold tracking-[-0.04em] text-white">{metric}</div><div className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/48">{metricLabel}</div></div><p className="mt-5 max-w-[330px] text-[14px] leading-relaxed text-white/64">{detail}</p></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="aperture" className="border-t border-white/10 px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20">
          <div><div className="section-meta"><span>OPT / 02</span><i /><span>VARIABLE APERTURE</span></div><p className="eyebrow">VARIABLE APERTURE</p><h2 className="mt-5 text-[clamp(3rem,5.2vw,5.6rem)] font-bold leading-[0.9] tracking-[-0.07em]">Control<br />the light.</h2><p className="mt-7 max-w-[370px] text-[16px] leading-relaxed text-white/62">Portrait depth to luminous night detail. Move the dial and preview the balance.</p><div className="mt-10 border-l border-[#0A84FF] pl-4"><p className="text-[11px] font-medium uppercase tracking-[0.17em] text-white/45">Simulated depth-of-field</p><p className="mt-1 font-mono text-sm text-white">{focusStrength}% subject separation</p></div></div>
          <div className="relative min-h-[450px] overflow-hidden border border-white/[0.14] bg-[#050505] p-6 sm:min-h-[520px] sm:p-8">
            <img src="/manus-storage/iphone18-aperture-assembly_e74a89f1.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_68%)]" />
            <div className="relative flex h-full flex-col justify-between">
              <div className="flex justify-between text-[10px] font-medium uppercase tracking-[0.16em] text-white/50"><span>Main camera plateau</span><span>Manual control</span></div>
              <div className="relative mx-auto grid h-[260px] w-[260px] place-items-center sm:h-[310px] sm:w-[310px]">
                <div className="absolute inset-0 rounded-full border border-white/15" />
                <div className="absolute inset-[12%] rounded-full border border-white/10" />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((tick) => <span key={tick} className="absolute top-1/2 h-[1px] w-3 origin-left bg-white/38" style={{ transform: `rotate(${tick * 45}deg) translateX(122px)` }} />)}
                <div className="aperture-blades"><div className="aperture-core" style={{ width: `${apertureDiameter}%`, height: `${apertureDiameter}%` }} /></div>
                <span className="relative z-10 font-mono text-[clamp(2rem,4vw,3.4rem)] tracking-[-0.07em] text-white">f/{aperture.toFixed(1)}</span>
              </div>
              <div className="grid gap-5 border-t border-white/15 pt-6 sm:grid-cols-[1fr_auto] sm:items-end"><div><div className="flex justify-between text-[10px] font-medium uppercase tracking-[0.16em] text-white/50"><label htmlFor="aperture-range">Wide</label><span>Deep</span></div><input id="aperture-range" type="range" min="1.4" max="4" step="0.1" value={aperture} onChange={(event) => setAperture(Number(event.target.value))} aria-label="Camera aperture simulation" className="aperture-range mt-3 w-full" /></div><div className="text-right"><p className="font-mono text-[11px] text-white/45">EXPOSURE</p><p className="mt-1 text-[19px] font-medium tracking-[-0.04em]">{Math.round((4.2 - aperture) / 2.8 * 62 + 38)}%</p></div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative border-t border-white/10 px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
        <div className="mx-auto max-w-[1440px]">
          <div className="section-meta"><span>UI / 03</span><i /><span>DISPLAY SYSTEM / ACTIVE AREA</span></div>
          <div className="grid gap-8 lg:grid-cols-[1.22fr_0.78fr] lg:items-end"><div><p className="eyebrow">INTERFACE, REDUCED</p><h2 className="mt-5 max-w-[740px] text-[clamp(3rem,6.6vw,7.4rem)] font-bold leading-[0.87] tracking-[-0.075em]">More display.<br /><span className="text-white/45">Less interruption.</span></h2></div><div className="border-l border-white/20 pl-5"><p className="font-mono text-[48px] leading-none tracking-[-0.07em] text-[#55a8ff]">35%</p><p className="mt-2 text-[11px] font-medium uppercase tracking-[0.17em] text-white/50">slimmer Dynamic Island concept</p></div></div>
          <div className="relative mt-16 h-[320px] overflow-hidden border border-white/[0.14] bg-[#070707] sm:h-[440px]">
            <div className="absolute inset-x-[12%] top-[13%] bottom-0 rounded-t-[42px] border-x border-t border-white/20 bg-[linear-gradient(120deg,#101010_0%,#020202_50%,#151515_100%)] shadow-[0_0_90px_rgba(10,132,255,0.12)] sm:inset-x-[22%]" />
            <div className="absolute left-1/2 top-[20%] h-[16px] w-[94px] -translate-x-1/2 rounded-full border border-white/10 bg-black shadow-[0_0_28px_rgba(10,132,255,0.28)]" />
            <div className="absolute left-1/2 top-[20%] h-[16px] w-[18px] translate-x-[27px] rounded-full bg-[#101010]" />
            <div className="absolute bottom-5 left-5 right-5 flex justify-between border-t border-white/10 pt-4 font-mono text-[10px] text-white/45 sm:bottom-7 sm:left-7 sm:right-7"><span>EDGE-TO-EDGE INTELLIGENCE</span><span>−35% / UI FOOTPRINT</span></div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 px-5 pb-12 pt-24 sm:px-8 sm:pb-16 sm:pt-32 lg:px-12 lg:pt-40">
        <div className="mx-auto max-w-[1440px]">
          <div className="section-meta"><span>END / 04</span><i /><span>CONTINUOUS PERFORMANCE / ALL-DAY POWER</span></div>
          <p className="eyebrow">A NEW STANDARD, IN MOTION</p>
          <div className="mt-5 flex flex-col justify-between gap-10 border-b border-white/15 pb-20 lg:flex-row lg:items-end"><h2 className="max-w-[900px] text-[clamp(3.25rem,7.3vw,8rem)] font-bold leading-[0.87] tracking-[-0.08em]">Made to keep<br />opening up.</h2><button onClick={replay} className="inline-flex w-fit items-center gap-3 border border-white/25 px-5 py-3 text-[11px] font-medium uppercase tracking-[0.18em] transition-all duration-150 hover:border-[#0A84FF] hover:bg-[#0A84FF] active:scale-[0.97]"><RotateCcw size={15} /> Replay the film</button></div>
          <footer className="flex flex-col gap-5 py-8 text-[11px] leading-relaxed text-white/42 sm:flex-row sm:items-center sm:justify-between"><p>Concept launch platform. Specifications and feature statements shown here are creative launch-direction content.</p><div className="flex gap-5"><a href="#top" className="transition-colors hover:text-white">Top</a><a href="#architecture" className="transition-colors hover:text-white">Architecture</a><a href="#aperture" className="transition-colors hover:text-white">Optics</a></div></footer>
        </div>
      </section>
    </main>
  );
}
