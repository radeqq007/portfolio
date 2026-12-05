import type { RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface Options {
  maxMove?: number;
  maxTilt?: number;
}

export const useCursorDrift = (
  ref: RefObject<HTMLElement | null>,
  { maxMove = 5, maxTilt = 0.02 }: Options = {},
) => {
  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const tweenVars = { duration: 0.9, ease: "power3.out" };

          const items = Array.from(root.children).map((el) => ({
            x: gsap.quickTo(el, "x", tweenVars),
            y: gsap.quickTo(el, "y", tweenVars),
            r: gsap.quickTo(el, "rotation", tweenVars),
          }));

          const onMove = (e: PointerEvent) => {
            const rect = root.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

            for (const { x, y, r } of items) {
              x(-nx * maxMove);
              y(-ny * maxMove);
              r(-nx * maxTilt);
            }
          };

          const onLeave = () => {
            for (const { x, y, r } of items) {
              x(0);
              y(0);
              r(0);
            }
          };

          root.addEventListener("pointermove", onMove);
          root.addEventListener("pointerleave", onLeave);

          return () => {
            root.removeEventListener("pointermove", onMove);
            root.removeEventListener("pointerleave", onLeave);
          };
        },
      );

      return () => mm.revert();
    },
    { scope: ref, dependencies: [maxMove, maxTilt] },
  );
};
