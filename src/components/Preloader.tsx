import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

const PATH =
  "M0 62.3276H29L83 18.8276L43.5 95.8276L130 7.82758L80.5 106.828L172 12.8276L125 101.328L187 43.8276L181.5 60.8276H202.5";

// Bounding box center
const CX = 101.25;
const CY = 57.33;

// Zoom X and Y
const ZX = 105.25;
const ZY = 57.33;

const STROKE_WIDTH = 3;
const WAVE_WIDTH = 202.5;

type Props = { onComplete?: () => void };

const Preloader = ({ onComplete }: Props) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const drawRef = useRef<SVGPathElement>(null);
  const holeRef = useRef<SVGPathElement>(null);
  const overlayRef = useRef<SVGRectElement>(null);
  const maskBgRef = useRef<SVGRectElement>(null);

  useLayoutEffect(() => {
    const svg = svgRef.current!;
    const draw = drawRef.current!;
    const hole = holeRef.current!;
    const boxes = [overlayRef.current!, maskBgRef.current!];

    const { width: W, height: H } = svg.getBoundingClientRect();

    const startScale = Math.min(2, (W * 0.7) / WAVE_WIDTH);
    const endScale = (Math.hypot(W, H) / STROKE_WIDTH) * 1.1;
    const ratio = endScale / startScale;

    const zoom = { p: 0 };

    const render = () => {
      const s = startScale * ratio ** zoom.p;
      const k = startScale / s;
      const cx = ZX + (CX - ZX) * k;
      const cy = ZY + (CY - ZY) * k;
      const w = W / s;
      const h = H / s;
      const x = cx - w / 2;
      const y = cy - h / 2;
      const pad = 2 / s;

      svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
      for (const el of boxes) {
        el.setAttribute("x", String(x - pad));
        el.setAttribute("y", String(y - pad));
        el.setAttribute("width", String(w + pad * 2));
        el.setAttribute("height", String(h + pad * 2));
      }
    };
    render();

    const len = draw.getTotalLength();

    const ctx = gsap.context(() => {
      gsap.set(draw, { strokeDasharray: len });

      gsap
        .timeline({ onComplete: () => onComplete?.() })
        .fromTo(
          draw,
          { strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" }
        )
        .addLabel("zoom", "+=0.2")
        .to(draw, { opacity: 0, duration: 0.5, ease: "none" }, "zoom")
        .to(hole, { opacity: 1, duration: 0.5, ease: "none" }, "zoom")
        .to(
          zoom,
          { p: 1, duration: 1, ease: "power2.in", onUpdate: render },
          "zoom"
        );
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="fixed inset-0 z-1000 pointer-events-none">
      <svg
        ref={svgRef}
        className="block h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="geometricPrecision"
      >
        <defs>
          <mask id="wave-mask">
            <rect ref={maskBgRef} fill="white" />
            <path
              ref={holeRef}
              d={PATH}
              fill="none"
              stroke="black"
              strokeWidth={STROKE_WIDTH}
              strokeMiterlimit="16"
              opacity="0"
            />
          </mask>
        </defs>

        <rect ref={overlayRef} className="fill-blackish" mask="url(#wave-mask)" />

        <path
          ref={drawRef}
          d={PATH}
          fill="none"
          stroke="#D0FF00"
          strokeWidth={STROKE_WIDTH}
          strokeMiterlimit="16"
        />
      </svg>
    </div>
  );
};

export default Preloader;
