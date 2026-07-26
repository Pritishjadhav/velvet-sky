"use client";

import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const [isMobile, setIsMobile] = useState(true);

  const outerRingRef = useRef<HTMLDivElement | null>(null);
  const innerDotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Detect mobile/touch devices
    const checkMobile = () => {
      const mobile = window.matchMedia("(max-width: 768px)").matches || 
                     ("ontouchstart" in window) || 
                     (navigator.maxTouchPoints > 0);
      setIsMobile(mobile);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  useEffect(() => {
    if (isMobile) return;

    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let isClicking = false;
    let isHidden = true;
    let animId: number;

    const updateVisibility = (hidden: boolean) => {
      isHidden = hidden;
      const opacity = hidden ? "0" : "1";
      if (outerRingRef.current) outerRingRef.current.style.opacity = opacity;
      if (innerDotRef.current) innerDotRef.current.style.opacity = opacity;
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (isHidden) {
        updateVisibility(false);
        // Snap current to target initially so it doesn't slide in from (0,0)
        currentX = targetX;
        currentY = targetY;
      }
    };

    const onMouseDown = () => {
      isClicking = true;
    };

    const onMouseUp = () => {
      isClicking = false;
    };

    const onMouseLeave = () => updateVisibility(true);
    const onMouseEnter = () => updateVisibility(false);

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.body.addEventListener("mouseleave", onMouseLeave);
    document.body.addEventListener("mouseenter", onMouseEnter);

    const tick = () => {
      // Spring interpolation for outer ring
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.18;
      currentY += dy * 0.18;

      // Apply transformations directly to DOM
      if (innerDotRef.current) {
        innerDotRef.current.style.transform = `translate3d(${targetX - 5}px, ${targetY - 5}px, 0) scale(${isClicking ? 1.4 : 1})`;
      }
      if (outerRingRef.current) {
        outerRingRef.current.style.transform = `translate3d(${currentX - 16}px, ${currentY - 16}px, 0) scale(${isClicking ? 0.8 : 1})`;
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    // Hide initially
    updateVisibility(true);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.body.removeEventListener("mouseleave", onMouseLeave);
      document.body.removeEventListener("mouseenter", onMouseEnter);
      cancelAnimationFrame(animId);
    };
  }, [isMobile]);

  if (isMobile) return null;

  return (
    <>
      {/* Outer Glow Ring */}
      <div
        ref={outerRingRef}
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-pink-400/30 dark:border-pink-300/40 pointer-events-none z-[99999] transition-opacity duration-300"
        style={{
          boxShadow: "0 0 10px rgba(244, 114, 182, 0.2)",
          willChange: "transform, opacity",
        }}
      />
      {/* Inner Heart Dot */}
      <div
        ref={innerDotRef}
        className="fixed top-0 left-0 w-2.5 h-2.5 bg-pink-500 rounded-full pointer-events-none z-[99999] transition-opacity duration-300"
        style={{
          willChange: "transform, opacity",
        }}
      />
    </>
  );
}
