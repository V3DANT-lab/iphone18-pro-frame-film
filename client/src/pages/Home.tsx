/**
 * Design philosophy — Scroll-Driven Landing Page skill:
 * Use one pinned, frame-accurate canvas film for the product reveal. Keep native scrolling
 * untouched and use IntersectionObserver-only reveals for ordinary content that follows.
 */
import { useEffect, useRef, useState } from "react";

const SPRITE_MANIFEST_URL = "/manus-storage/iphone18-sprite-runtime-manifest_5a9f03d4.json";
const POSTER_FRAME_URL = "/manus-storage/ezgif-frame-001_df0fbc9b.jpg";
const MAX_RENDER_PIXEL_RATIO = 1.5;

type SpriteManifest = {
  frameCount: number;
  framesPerSheet: number;
  frameWidth: number;
  frameHeight: number;
  columns: number;
  rows: number;
  sheets: string[];
};

type FilmScene = {
  id: string;
  start: number;
  end: number;
  label: string;
  title: React.ReactNode;
  body: string;
  alignment: "left" | "right";
};

const FILM_SCENES: FilmScene[] = [
  { id: "opening", start: 0, end: 96, label: "01 / DIRECT INPUT", title: <>iPhone<br />18 Pro</>, body: "A product sequence, mapped directly to your scroll.", alignment: "left" },
  { id: "silicon", start: 97, end: 208, label: "02 / A20 PRO", title: <>Compute.<br /><span>Routed.</span></>, body: "2nm architecture. More throughput per measured watt.", alignment: "right" },
  { id: "signal", start: 209, end: 318, label: "03 / APPLE C2", title: <>Signal.<br /><span>Governed.</span></>, body: "Cellular, satellite, and location control on one native layer.", alignment: "left" },
  { id: "optics", start: 319, end: 452, label: "04 / VARIABLE APERTURE", title: <>Aperture.<br /><span>Variable.</span></>, body: "f/1.4 to f/4.0. Light and depth, mechanically directed.", alignment: "right" },
  { id: "interface", start: 453, end: 548, label: "05 / DISPLAY SYSTEM", title: <>Display.<br /><span>Cleared.</span></>, body: "A reduced Dynamic Island profile preserves more of the surface.", alignment: "left" },
  { id: "power", start: 549, end: 637, label: "06 / POWER ENGINE", title: <>Thermal.<br /><span>Managed.</span></>, body: "High-density power, directed through a measured thermal path.", alignment: "right" },
];

const DETAIL_CHAPTERS = [
  {
    number: "01",
    label: "A20 PRO / 2NM",
    title: "Compute, directed.",
    body: "A20 Pro is a concept architecture tuned for a direct performance path with lower power demand under high-intensity work.",
    metrics: [["2nm", "process architecture"], ["+18%", "performance throughput"], ["−30%", "power demand"]],
  },
  {
    number: "02",
    label: "APPLE C2 / SIGNAL",
    title: "Signal, governed.",
    body: "The C2 modem concept unifies cellular response, satellite reach, and location decisions under one controllable system.",
    metrics: [["5G", "native cellular layer"], ["SAT", "satellite fallback"], ["ON", "precise location control"]],
  },
  {
    number: "03",
    label: "VARIABLE APERTURE / OPTICS",
    title: "Light, mechanically directed.",
    body: "Move from a wide f/1.4 entrance to controlled f/4.0 depth. The main camera plateau follows your chosen optical state.",
    metrics: [["f/1.4", "open aperture"], ["f/4.0", "controlled depth"], ["1×", "main camera plateau"]],
  },
];

function getScene(frame: number) {
  return FILM_SCENES.find((scene) => frame >= scene.start && frame <= scene.end) ?? FILM_SCENES[0];
}

function drawSpriteCover(
  context: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  sourceX: number,
  sourceY: number,
  sourceWidth: number,
  sourceHeight: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  const sourceRatio = sourceWidth / sourceHeight;
  const canvasRatio = canvasWidth / canvasHeight;
  const drawWidth = sourceRatio > canvasRatio ? canvasHeight * sourceRatio : canvasWidth;
  const drawHeight = sourceRatio > canvasRatio ? canvasHeight : canvasWidth / sourceRatio;
  context.drawImage(sheet, sourceX, sourceY, sourceWidth, sourceHeight, (canvasWidth - drawWidth) / 2, (canvasHeight - drawHeight) / 2, drawWidth, drawHeight);
}

export default function Home() {
  const wrapperRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetsRef = useRef<HTMLImageElement[]>([]);
  const manifestRef = useRef<SpriteManifest | null>(null);
  const frameRafRef = useRef<number | null>(null);
  const renderedFrameRef = useRef(0);
  const sceneRef = useRef(FILM_SCENES[0]);
  const canvasSizeRef = useRef({ width: 0, height: 0, pixelRatio: 1 });
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const rulerRef = useRef<HTMLSpanElement>(null);
  const [manifest, setManifest] = useState<SpriteManifest | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isFilmReady, setIsFilmReady] = useState(false);
  const [activeScene, setActiveScene] = useState<FilmScene>(FILM_SCENES[0]);

  useEffect(() => {
    let cancelled = false;
    const preloadFilm = async () => {
      try {
        const response = await fetch(SPRITE_MANIFEST_URL);
        if (!response.ok) throw new Error("The optimized frame manifest could not be loaded.");
        const filmManifest = await response.json() as SpriteManifest;
        let resolvedCount = 0;
        const sheets = await Promise.all(filmManifest.sheets.map((source) => new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image();
          image.decoding = "async";
          image.onload = async () => {
            try { await image.decode(); } catch { /* Browsers may already decode on load. */ }
            resolvedCount += 1;
            if (!cancelled) setLoadingProgress(Math.round((resolvedCount / filmManifest.sheets.length) * 100));
            resolve(image);
          };
          image.onerror = () => reject(new Error(`A sprite sheet failed to load: ${source}`));
          image.src = source;
        })));
        if (!cancelled) {
          sheetsRef.current = sheets;
          manifestRef.current = filmManifest;
          setManifest(filmManifest);
          setIsFilmReady(true);
        }
      } catch {
        if (!cancelled) setLoadingProgress(100);
      }
    };
    preloadFilm();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = Array.from(document.querySelectorAll<HTMLElement>(".native-reveal"));
    if (mediaQuery.matches) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -10% 0px" });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [isFilmReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper || !manifest || !isFilmReady) return;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;

    const renderFrame = (frame: number) => {
      const currentManifest = manifestRef.current;
      if (!currentManifest) return;
      const index = Math.max(0, Math.min(currentManifest.frameCount - 1, frame));
      const sheetIndex = Math.floor(index / currentManifest.framesPerSheet);
      const localIndex = index % currentManifest.framesPerSheet;
      const sheet = sheetsRef.current[sheetIndex];
      if (!sheet) return;
      const { width, height, pixelRatio } = canvasSizeRef.current;
      const sourceX = (localIndex % currentManifest.columns) * currentManifest.frameWidth;
      const sourceY = Math.floor(localIndex / currentManifest.columns) * currentManifest.frameHeight;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.fillStyle = "#000";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "medium";
      drawSpriteCover(context, sheet, sourceX, sourceY, currentManifest.frameWidth, currentManifest.frameHeight, width, height);
      renderedFrameRef.current = index;

      const progress = currentManifest.frameCount > 1 ? index / (currentManifest.frameCount - 1) : 0;
      if (counterRef.current) counterRef.current.textContent = String(index + 1).padStart(3, "0");
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
      if (rulerRef.current) rulerRef.current.style.transform = `scaleY(${Math.max(progress, 0.015)})`;
      const scene = getScene(index);
      if (scene.id !== sceneRef.current.id) {
        sceneRef.current = scene;
        setActiveScene(scene);
      }
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_RENDER_PIXEL_RATIO);
      canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio));
      canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio));
      canvasSizeRef.current = { width: bounds.width, height: bounds.height, pixelRatio };
      renderFrame(renderedFrameRef.current);
    };

    const updateFilm = () => {
      frameRafRef.current = null;
      const rectangle = wrapper.getBoundingClientRect();
      const available = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const fraction = Math.min(1, Math.max(0, -rectangle.top / available));
      const nextFrame = Math.min(manifest.frameCount - 1, Math.floor(fraction * manifest.frameCount));
      if (nextFrame !== renderedFrameRef.current) renderFrame(nextFrame);
    };

    const onScroll = () => {
      if (frameRafRef.current !== null) return;
      frameRafRef.current = window.requestAnimationFrame(updateFilm);
    };

    resize();
    renderFrame(0);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      if (frameRafRef.current !== null) cancelAnimationFrame(frameRafRef.current);
    };
  }, [isFilmReady, manifest]);

  const totalFrames = manifest?.frameCount ?? 638;

  return (
    <main className="scroll-landing">
      <header className="site-header"><a href="#top" aria-label="Return to the product film"><i className="capsule-mark" aria-hidden="true"><b /></i><span>iPhone 18 Pro</span></a><span>Concept system / 2026</span></header>

      <section id="top" ref={wrapperRef} className="film-wrapper">
        <div className="film-sticky">
          <img className="film-poster" src={POSTER_FRAME_URL} alt="iPhone 18 Pro concept product film" />
          <canvas ref={canvasRef} className="film-canvas" aria-hidden="true" />
          <div className="film-contrast" aria-hidden="true" />

          {!isFilmReady && <div className="film-loader"><span>DECODING PRODUCT FILM</span><strong>{loadingProgress}%</strong><i><b style={{ transform: `scaleX(${loadingProgress / 100})` }} /></i></div>}

          <div className="film-telemetry"><span>FRAME</span><strong ref={counterRef}>001</strong><i /><span>{String(totalFrames).padStart(3, "0")}</span></div>
          <div className="film-ruler" aria-hidden="true"><span>001</span><i><b ref={rulerRef} /></i><span>{String(totalFrames).padStart(3, "0")}</span></div>
          <div className="film-calibration" aria-hidden="true"><span>SEQUENCE / {String(totalFrames).padStart(3, "0")}</span><i /><span>SCROLL SENSOR / ON</span></div>

          <div className={`film-copy film-copy-${activeScene.alignment}`} key={activeScene.id}>
            <p><i /> {activeScene.label}</p>
            <h1>{activeScene.title}</h1>
            <span>{activeScene.body}</span>
          </div>

          <div className="film-bottom"><span>Native scroll / exact frame sync</span><span>Product film 01</span></div>
          <div className="film-progress"><i ref={progressRef} /></div>
        </div>
      </section>

      <section className="manifesto-section">
        <div className="manifesto-grid native-reveal">
          <p className="section-index">SYSTEM / 18</p>
          <h2>One film.<br />Every system in focus.</h2>
          <p className="section-body">The reveal was only the first chapter. The platform underneath makes performance, connection, optics, and power feel like one considered instrument.</p>
        </div>
      </section>

      <section className="detail-section" aria-label="Product systems">
        {DETAIL_CHAPTERS.map((chapter, index) => (
          <article className="detail-chapter native-reveal" key={chapter.number}>
            <div className="detail-meta"><span>{chapter.number}</span><i /><span>{chapter.label}</span></div>
            <div className="detail-content"><h3>{chapter.title}</h3><p>{chapter.body}</p></div>
            {chapter.number === "03" && <div className="aperture-interface" aria-label="Variable aperture reference"><div className="aperture-dial"><i /><b /></div><div><span>OPTICAL CONTROL</span><strong>f/1.4 — f/4.0</strong></div></div>}
            <div className="detail-metrics">
              {chapter.metrics.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
            </div>
            <span className="detail-sequence">0{index + 1} / 03</span>
          </article>
        ))}
      </section>

      <section className="closing-section">
        <div className="closing-content native-reveal"><p className="section-index">SYSTEM / RESOLVED</p><h2>Every input.<br /><span>Accounted for.</span></h2><p>iPhone 18 Pro is a concept launch platform built around precise inputs, native motion, and a product that remains at the center of the experience.</p><a href="#top">Return to the film <i>↗</i></a></div>
      </section>

      <footer><span>Concept product experience</span><span>Frame sequence: {String(totalFrames).padStart(3, "0")} images / optimized sprite film</span></footer>
    </main>
  );
}
