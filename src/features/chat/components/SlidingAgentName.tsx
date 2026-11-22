/**
 * @fileoverview Smoothly scrolls/slides long truncated agent names horizontally on hover.
 */

import { useEffect, useRef, useState } from 'react';

export function SlidingAgentName({ name }: { readonly name: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [overflowPx, setOverflowPx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const updateOverflow = () => {
      if (containerRef.current && textRef.current) {
        const diff =
          textRef.current.scrollWidth - containerRef.current.clientWidth;
        setOverflowPx(diff > 0 ? diff : 0);
      }
    };
    updateOverflow();
    window.addEventListener('resize', updateOverflow);
    return () => window.removeEventListener('resize', updateOverflow);
  }, [name]);

  const slideDuration = Math.max(1.5, overflowPx / 35);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="overflow-hidden whitespace-nowrap min-w-0 flex-1 relative"
    >
      <span
        ref={textRef}
        style={{
          transform:
            isHovered && overflowPx > 0
              ? `translateX(-${overflowPx + 8}px)`
              : 'translateX(0)',
          transition:
            isHovered && overflowPx > 0
              ? `transform ${slideDuration}s cubic-bezier(0.2, 0.8, 0.4, 1)`
              : 'transform 0.4s ease-out',
        }}
        className="inline-block"
      >
        {name}
      </span>
    </div>
  );
}
