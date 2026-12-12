import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils";

type Props = {
  children: string;
  className?: string;
  speed?: number;
};

const MarqueeText = ({ children, className = "", speed = 30 }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [overflowing, setOverflowing] = useState(false);
  const [duration, setDuration] = useState(10);

  useEffect(() => {
    const check = () => {
      const container = containerRef.current;
      const text = textRef.current;
      if (!container || !text) return;

      const isOverflowing = text.scrollWidth > container.clientWidth;
      setOverflowing(isOverflowing);
      // gap + text width = distance of one loop
      setDuration((text.scrollWidth + 48) / speed);
    };

    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [children, speed]);

  return (
    <div
      ref={containerRef}
      className="w-full min-w-0 overflow-hidden whitespace-nowrap [contain:inline-size]"
    >
      <div
        className={cn("inline-flex", overflowing && "animate-marquee")}
        style={overflowing ? { animationDuration: `${duration}s` } : undefined}
      >
        <span ref={textRef} className={cn(className, overflowing && "pr-12")}>
          {children}
        </span>
        {overflowing && (
          <span className={cn(className, "pr-12")} aria-hidden>
            {children}
          </span>
        )}
      </div>
    </div>
  );
};

export default MarqueeText;
