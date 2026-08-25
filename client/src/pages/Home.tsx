/**
 * Design philosophy — Obsidian Precision, reduced:
 * The video frames are the only visual surface. All narrative elements are transparent text
 * annotations that sit in protected frame space; no cards, panels, or opaque sections remain.
 */
import { useEffect, useRef, useState } from "react";

const FRAME_MANIFEST_URL = "/manus-storage/iphone18-full-frame-manifest_19849ba0.json";
const FIRST_FRAME_URL = "/manus-storage/ezgif-frame-001_df0fbc9b.jpg";
const MAX_CONCURRENT_LOADS = 6;
const UI_UPDATE_INTERVAL = 120;
const MAX_RENDER_PIXEL_RATIO = 1.25;

type Scene = {
  id: string;
  start: number;
  end: number;
  tag: string;
  title: React.ReactNode;
  body: string;
  alignment: "left" | "right";
  specifications?: Array<{ value: string; label: string; detail: string }>;
};

const SCENES: Scene[] = [
  {
    id: "intro",
    start: 0,
    end: 82,
    tag: "iPhone 18 Pro / 01",
    title: <>iPhone<br />18 Pro</>,
    body: "Built on the smallest architecture. Made for the biggest ideas.",
    alignment: "left",
  },
  {
    id: "silicon",
    start: 83,
    end: 195,
    tag: "A20 Pro / 2nm",
    title: <>More speed.<br /><span>Less demand.</span></>,
    body: "+18% performance throughput. 30% less power for the work that keeps going.",
    alignment: "right",
    specifications: [
      { value: "2nm", label: "Process", detail: "A smaller compute architecture designed for more work in less space." },
      { value: "+18%", label: "Throughput", detail: "Performance headroom for demanding on-device work." },
      { value: "−30%", label: "Power", detail: "Lower energy demand per high-intensity task." },
    ],
  },
  {
    id: "signal",
    start: 196,
    end: 315,
    tag: "Apple C2 / native signal",
    title: <>Stay with<br /><span>the signal.</span></>,
    body: "Enhanced 5G and satellite connectivity, with Limit Precise Location ready when you need it.",
    alignment: "left",
  },
  {
    id: "optics",
    start: 316,
    end: 440,
    tag: "Variable Aperture / f1.4—f4.0",
    title: <>Open the aperture.<br /><span>Control the moment.</span></>,
    body: "Manual light control and depth-of-field manipulation from the main camera plateau.",
    alignment: "right",
    specifications: [
      { value: "f/1.4", label: "Open", detail: "Bring in more light when the scene gets darker." },
      { value: "f/4.0", label: "Controlled", detail: "Refine depth and hold more of the frame in focus." },
      { value: "1×", label: "Main camera", detail: "Manual optical control from the primary camera plateau." },
    ],
  },
  {
    id: "interface",
    start: 441,
    end: 545,
    tag: "Dynamic Island / 35% smaller",
    title: <>More display.<br /><span>Less interruption.</span></>,
    body: "A slimmer cutout layout keeps the interface closer to the edge of the moment.",
    alignment: "left",
  },
  {
    id: "power",
    start: 546,
    end: 637,
    tag: "Power engine / 5,000+ mAh",
    title: <>The day,<br /><span>extended.</span></>,
    body: "High-density power and refined thermal management for all-day, multi-day efficiency.",
    alignment: "right",
  },
];

function drawCover(context: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number) {
  const sourceRatio = image.naturalWidth / image.naturalHeight;
  const targetRatio = width / height;
  const drawWidth = sourceRatio > targetRatio ? height * sourceRatio : width;
  const drawHeight = sourceRatio > targetRatio ? height : width / sourceRatio;
  const x = (width - drawWidth) / 2;
  const y = (height - drawHeight) / 2;
  context.drawImage(image, x, y, drawWidth, drawHeight);
}

function getScene(frame: number) {
  return SCENES.find((scene) => frame >= scene.start && frame <= scene.end) ?? SCENES[0];
}

export default function Home() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sourcesRef = useRef<string[]>([]);
  const frameCacheRef = useRef(new Map<number, HTMLImageElement>());
  const pendingRef = useRef(new Set<number>());
  const queueRef = useRef<number[]>([]);
  const activeLoadsRef = useRef(0);
  const targetFrameRef = useRef(0);
  const drawnFrameRef = useRef(-1);
  const lastScrollFrameRef = useRef(0);
  const lastUiFrameRef = useRef(0);
  const lastUiUpdateRef = useRef(0);
  const lastScrollTimeRef = useRef(0);
  const lastBufferUpdateRef = useRef(0);
  const activeSceneRef = useRef<Scene>(SCENES[0]);
  const canvasSizeRef = useRef({ width: 0, height: 0, pixelRatio: 1 });
  const scrollRafRef = useRef<number | null>(null);
  const [frameSources, setFrameSources] = useState<string[]>([]);
  const [frameIndex, setFrameIndex] = useState(0);
  const [bufferedCount, setBufferedCount] = useState(0);
  const [activeScene, setActiveScene] = useState<Scene>(SCENES[0]);
  const [isSpecOpen, setIsSpecOpen] = useState(false);

  const scene = activeScene;
  const progress = frameSources.length > 1 ? frameIndex / (frameSources.length - 1) : 0;

  useEffect(() => {
    let cancelled = false;
    fetch(FRAME_MANIFEST_URL)
      .then((response) => {
        if (!response.ok) throw new Error("Frame manifest could not be loaded");
        return response.json() as Promise<string[]>;
      })
      .then((sources) => {
        if (!cancelled && Array.isArray(sources) && sources.length) {
          sourcesRef.current = sources;
          setFrameSources(sources);
        }
      })
      .catch(() => {
        if (!cancelled) {
          sourcesRef.current = [FIRST_FRAME_URL];
          setFrameSources([FIRST_FRAME_URL]);
        }
      });

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    setIsSpecOpen(false);
  }, [activeScene.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frameSources.length) return;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;

    const requestRender = () => {
      const target = targetFrameRef.current;
      const candidate = frameCacheRef.current.has(target)
        ? target
        : Array.from(frameCacheRef.current.keys()).sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0];
      if (candidate === undefined) return;

      const image = frameCacheRef.current.get(candidate);
      if (!image) return;
      if (candidate === drawnFrameRef.current) return;
      const { width, height, pixelRatio } = canvasSizeRef.current;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.fillStyle = "#000";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "medium";
      drawCover(context, image, width, height);
      drawnFrameRef.current = candidate;
      const renderedScene = getScene(candidate);
      if (renderedScene.id !== activeSceneRef.current.id) {
        activeSceneRef.current = renderedScene;
        setActiveScene(renderedScene);
      }
      const now = performance.now();
      if (candidate !== lastUiFrameRef.current && (Math.abs(candidate - lastUiFrameRef.current) >= 4 || now - lastUiUpdateRef.current >= UI_UPDATE_INTERVAL)) {
        lastUiFrameRef.current = candidate;
        lastUiUpdateRef.current = now;
        setFrameIndex(candidate);
      }
    };

    const evictDistantFrames = (center: number) => {
      const keepFrom = Math.max(0, center - 20);
      const keepTo = Math.min(frameSources.length - 1, center + 76);
      frameCacheRef.current.forEach((_image, index) => {
        if (index < keepFrom || index > keepTo) frameCacheRef.current.delete(index);
      });
    };

    const loadNext = () => {
      while (activeLoadsRef.current < MAX_CONCURRENT_LOADS && queueRef.current.length) {
        const index = queueRef.current.shift();
        if (index === undefined || pendingRef.current.has(index) || frameCacheRef.current.has(index)) continue;

        activeLoadsRef.current += 1;
        pendingRef.current.add(index);
        const image = new Image();
        image.decoding = "async";
        image.onload = () => {
          frameCacheRef.current.set(index, image);
          pendingRef.current.delete(index);
          activeLoadsRef.current -= 1;
          if (frameCacheRef.current.size - lastBufferUpdateRef.current >= 8 || index === targetFrameRef.current) {
            lastBufferUpdateRef.current = frameCacheRef.current.size;
            setBufferedCount(frameCacheRef.current.size);
          }
          if (index === targetFrameRef.current || drawnFrameRef.current < 0) requestRender();
          loadNext();
        };
        image.onerror = () => {
          pendingRef.current.delete(index);
          activeLoadsRef.current -= 1;
          loadNext();
        };
        image.src = frameSources[index];
      }
    };

    const warmWindow = (center: number, rapidInput: boolean) => {
      const movingForward = center >= lastScrollFrameRef.current;
      const ahead = rapidInput ? 48 : 88;
      const behind = rapidInput ? 8 : 20;
      const nextQueue: number[] = [];
      const queued = new Set<number>();
      const enqueue = (index: number) => {
        if (index < 0 || index >= frameSources.length || queued.has(index) || pendingRef.current.has(index) || frameCacheRef.current.has(index)) return;
        queued.add(index);
        nextQueue.push(index);
      };

      enqueue(center);
      for (let offset = 1; offset <= ahead; offset += 1) enqueue(center + (movingForward ? offset : -offset));
      for (let offset = 1; offset <= behind; offset += 1) enqueue(center + (movingForward ? -offset : offset));
      queueRef.current = nextQueue;
      evictDistantFrames(center);
      loadNext();
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_RENDER_PIXEL_RATIO);
      canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio));
      canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio));
      canvasSizeRef.current = { width: bounds.width, height: bounds.height, pixelRatio };
      drawnFrameRef.current = -1;
      requestRender();
    };

    const updateFromScroll = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const availableScroll = Math.max(1, stage.offsetHeight - window.innerHeight);
      const rawProgress = (window.scrollY - stage.offsetTop) / availableScroll;
      const clampedProgress = Math.min(1, Math.max(0, rawProgress));
      const nextFrame = Math.round(clampedProgress * (frameSources.length - 1));
      const now = performance.now();
      const rapidInput = Math.abs(nextFrame - lastScrollFrameRef.current) > 8 && now - lastScrollTimeRef.current < 120;
      targetFrameRef.current = nextFrame;
      warmWindow(nextFrame, rapidInput);
      if (drawnFrameRef.current !== nextFrame) requestRender();
      lastScrollFrameRef.current = nextFrame;
      lastScrollTimeRef.current = now;
    };

    const onScroll = () => {
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = requestAnimationFrame(() => {
        scrollRafRef.current = null;
        updateFromScroll();
      });
    };

    resize();
    warmWindow(0, false);
    updateFromScroll();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
    };
  }, [frameSources]);

  return (
    <main className="frame-experience">
      <header className="frame-header">
        <a href="#top" className="frame-wordmark"><i className="brand-capsule" aria-hidden="true"><b /></i><span>iPhone 18 Pro</span></a>
        <p>Concept launch experience</p>
      </header>

      <section id="top" ref={stageRef} className="frame-scroll-stage">
        <div className="frame-viewport">
          <img src={FIRST_FRAME_URL} className="frame-fallback" alt="iPhone 18 Pro product film" />
          <canvas ref={canvasRef} className="frame-canvas" aria-hidden="true" />
          <div className="frame-contrast" aria-hidden="true" />

          <div className="frame-counter" aria-live="polite">
            <span>FRAME</span>
            <b>{String(frameIndex + 1).padStart(3, "0")}</b>
            <i />
            <span>{String(frameSources.length || 638).padStart(3, "0")}</span>
          </div>

          <div className="frame-ruler" aria-hidden="true">
            <span>001</span>
            <i><b style={{ transform: `scaleY(${Math.max(progress, 0.015)})` }} /></i>
            <span>{String(frameSources.length || 638).padStart(3, "0")}</span>
          </div>

          <div
            className={`scene-copy scene-${scene.alignment} ${scene.specifications ? "has-specifications" : ""}`}
            key={scene.id}
            onPointerEnter={() => scene.specifications && setIsSpecOpen(true)}
            onPointerLeave={() => scene.specifications && setIsSpecOpen(false)}
            onFocus={() => scene.specifications && setIsSpecOpen(true)}
            onBlur={() => scene.specifications && setIsSpecOpen(false)}
          >
            <p className="scene-tag"><i /> {scene.tag}</p>
            <h1>{scene.title}</h1>
            <p className="scene-body">{scene.body}</p>
            {scene.specifications && (
              <div className={`specification-reveal ${isSpecOpen ? "is-open" : ""}`}>
                <button
                  type="button"
                  className="specification-trigger"
                  onClick={() => setIsSpecOpen(true)}
                  aria-expanded={isSpecOpen}
                  aria-controls={`${scene.id}-specifications`}
                >
                  <span>Reveal specifications</span><i aria-hidden="true" />
                </button>
                <div id={`${scene.id}-specifications`} className="specification-grid">
                  {scene.specifications.map((specification) => (
                    <div className="specification-item" key={specification.label}>
                      <strong>{specification.value}</strong>
                      <span>{specification.label}</span>
                      <p>{specification.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="frame-footer">
            <p><i className="footer-signal" /> {frameIndex === 0 ? "Scroll to play the full sequence" : scene.tag}</p>
            <p className="frame-cache">{bufferedCount ? "Target priority active" : "Preparing sequence"}</p>
          </div>

          <div className="frame-progress" aria-hidden="true"><i style={{ transform: `scaleX(${progress})` }} /></div>
        </div>
      </section>
    </main>
  );
}
